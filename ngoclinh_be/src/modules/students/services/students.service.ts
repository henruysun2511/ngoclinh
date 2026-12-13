import { Injectable } from '@nestjs/common';
import { DataSource, QueryFailedError } from 'typeorm';
import { BaseQueryDto } from '../../../common/dto/base-query.dto';
import { PaginatedResponse } from '../../../common/response/paginated-response';
import { DEFAULT_TIMEZONE } from '../../settings/constants/settings.constant';
import { StudentStatus } from '../constants/students.constant';
import {
  CreateStudentDto,
  CreateStudentFeeRateDto,
  CreateStudentStatusDto,
  DuplicateCheckDto,
  StudentQueryDto,
  UpdateStudentDto,
} from '../dto/request/students.dto';
import { Student } from '../entities/student.entity';
import { StudentFeeRate } from '../entities/student-fee-rate.entity';
import { StudentStatusHistory } from '../entities/student-status-history.entity';
import {
  DuplicateStudentStatusDateException,
  StudentFeeRangeOverlapException,
  StudentNotFoundException,
  StudentVersionConflictException,
} from '../exceptions/student.exception';
import { StudentRepository } from '../repositories/student.repository';
import {
  AuditAction,
  AuditModuleName,
} from '../../audit/constants/audit.constant';
import { AuditService } from '../../audit/services/audit.service';

function todayYmd(): string {
  return new Date().toLocaleDateString('en-CA', {
    timeZone: DEFAULT_TIMEZONE,
  });
}

@Injectable()
export class StudentsService {
  constructor(
    private readonly students: StudentRepository,
    private readonly dataSource: DataSource,
    private readonly auditService: AuditService,
  ) {}

  async findAll(userId: string, query: StudentQueryDto) {
    const [items, total] = await this.students.findList(
      userId,
      query,
      todayYmd(),
    );
    return PaginatedResponse.of(items, total, query.page, query.page_size);
  }

  async findOne(userId: string, id: string) {
    const student = await this.students.findByIdForUser(userId, id);
    if (!student) throw new StudentNotFoundException();
    const today = todayYmd();
    const [current_status, current_fee_amount] = await Promise.all([
      this.students.getCurrentStatus(student.id, today),
      this.students.getCurrentFeeAmount(student.id, today),
    ]);
    return { ...student, current_status, current_fee_amount };
  }

  async assertStudentOwned(userId: string, id: string): Promise<Student> {
    const student = await this.students.findByIdForUser(userId, id);
    if (!student) throw new StudentNotFoundException();
    return student;
  }

  async getEffectiveFeeForDate(
    userId: string,
    studentId: string,
    dateYmd: string,
  ): Promise<{ id: string; amount: string } | null> {
    await this.assertStudentOwned(userId, studentId);
    const rate = await this.students.getEffectiveFeeRate(studentId, dateYmd);
    return rate ? { id: rate.id, amount: rate.amount } : null;
  }

  async getStatusForDate(
    userId: string,
    studentId: string,
    dateYmd: string,
  ): Promise<StudentStatus> {
    await this.assertStudentOwned(userId, studentId);
    return this.students.getCurrentStatus(studentId, dateYmd);
  }

  async listBasicForUser(userId: string): Promise<Student[]> {
    return this.students.findAllForUser(userId);
  }

  async duplicateCheck(userId: string, dto: DuplicateCheckDto) {
    const matches = await this.students.findDuplicates(userId, dto);
    return {
      matches,
      warning:
        matches.length > 0
          ? `Tìm thấy ${matches.length} hồ sơ có thông tin tương tự.`
          : null,
    };
  }

  async create(userId: string, dto: CreateStudentDto) {
    const today = todayYmd();
    return this.dataSource.transaction(async (manager) => {
      const studentRepo = manager.getRepository(Student);
      const statusRepo = manager.getRepository(StudentStatusHistory);
      const feeRepo = manager.getRepository(StudentFeeRate);

      const saved = await studentRepo.save(
        studentRepo.create({
          user_id: userId,
          full_name: dto.full_name,
          class_name: dto.class_name ?? null,
          subject: dto.subject ?? null,
          start_date: dto.start_date ?? null,
          student_phone: dto.student_phone ?? null,
          student_email: dto.student_email ?? null,
          guardian_name: dto.guardian_name ?? null,
          guardian_phone: dto.guardian_phone ?? null,
          guardian_email: dto.guardian_email ?? null,
          notes: dto.notes ?? null,
          avatar_url: dto.avatar_url ?? null,
          avatar_key: dto.avatar_key ?? null,
        }),
      );

      await statusRepo.save(
        statusRepo.create({
          student_id: saved.id,
          status: StudentStatus.ACTIVE,
          effective_from: dto.start_date ?? today,
          reason: 'Khởi tạo hồ sơ học sinh',
          changed_by: userId,
        }),
      );

      let currentFeeAmount: string | null = null;
      if (dto.initial_fee) {
        const fee = await feeRepo.save(
          feeRepo.create({
            student_id: saved.id,
            amount: String(dto.initial_fee.amount),
            valid_from: dto.initial_fee.valid_from,
            valid_to: null,
            reason: 'Mức phí ban đầu',
            created_by: userId,
          }),
        );
        if (fee.valid_from <= today) currentFeeAmount = fee.amount;
      }

      await this.auditService.record(
        {
          actor_id: userId,
          module: AuditModuleName.STUDENTS,
          action: AuditAction.CREATE,
          entity_type: 'student',
          entity_id: saved.id,
          summary: `Thêm hồ sơ học sinh ${saved.full_name}`,
          after_data: {
            full_name: saved.full_name,
            class_name: saved.class_name,
            subject: saved.subject,
            current_fee_amount: currentFeeAmount,
          },
        },
        manager,
      );

      return {
        ...saved,
        current_status: StudentStatus.ACTIVE,
        current_fee_amount: currentFeeAmount,
      };
    });
  }

  async update(userId: string, id: string, dto: UpdateStudentDto) {
    return this.dataSource.transaction(async (manager) => {
      const existing = await this.students.findForUpdate(userId, id, manager);
      if (!existing) throw new StudentNotFoundException();
      if (existing.row_version !== dto.row_version)
        throw new StudentVersionConflictException();

      const changes: Partial<Student> = {};
      if (dto.full_name !== undefined) changes.full_name = dto.full_name;
      if (dto.class_name !== undefined) changes.class_name = dto.class_name;
      if (dto.subject !== undefined) changes.subject = dto.subject;
      if (dto.start_date !== undefined) changes.start_date = dto.start_date;
      if (dto.student_phone !== undefined)
        changes.student_phone = dto.student_phone;
      if (dto.student_email !== undefined)
        changes.student_email = dto.student_email;
      if (dto.guardian_name !== undefined)
        changes.guardian_name = dto.guardian_name;
      if (dto.guardian_phone !== undefined)
        changes.guardian_phone = dto.guardian_phone;
      if (dto.guardian_email !== undefined)
        changes.guardian_email = dto.guardian_email;
      if (dto.notes !== undefined) changes.notes = dto.notes;
      if (dto.avatar_url !== undefined) changes.avatar_url = dto.avatar_url;
      if (dto.avatar_key !== undefined) changes.avatar_key = dto.avatar_key;

      Object.assign(existing, changes);
      const saved = await manager.getRepository(Student).save(existing);

      await this.auditService.record(
        {
          actor_id: userId,
          module: AuditModuleName.STUDENTS,
          action: AuditAction.UPDATE,
          entity_type: 'student',
          entity_id: saved.id,
          summary: `Cập nhật hồ sơ học sinh ${saved.full_name}`,
          after_data: changes as Record<string, unknown>,
        },
        manager,
      );

      const today = todayYmd();
      const [current_status, current_fee_amount] = await Promise.all([
        this.students.getCurrentStatus(saved.id, today, manager),
        this.students.getCurrentFeeAmount(saved.id, today, manager),
      ]);
      return { ...saved, current_status, current_fee_amount };
    });
  }

  async getStatusHistory(userId: string, id: string, query: BaseQueryDto) {
    const student = await this.students.findByIdForUser(userId, id);
    if (!student) throw new StudentNotFoundException();

    const [items, total] = await this.dataSource
      .getRepository(StudentStatusHistory)
      .findAndCount({
        where: { student_id: id },
        order: { effective_from: 'DESC', created_at: 'DESC' },
        skip: query.skip,
        take: query.page_size,
      });
    return PaginatedResponse.of(items, total, query.page, query.page_size);
  }

  async addStatusHistory(
    userId: string,
    id: string,
    dto: CreateStudentStatusDto,
  ) {
    return this.dataSource.transaction(async (manager) => {
      const student = await this.students.findForUpdate(userId, id, manager);
      if (!student) throw new StudentNotFoundException();
      if (student.row_version !== dto.row_version)
        throw new StudentVersionConflictException();

      const statusRepo = manager.getRepository(StudentStatusHistory);
      try {
        const record = await statusRepo.save(
          statusRepo.create({
            student_id: student.id,
            status: dto.status,
            effective_from: dto.effective_from,
            reason: dto.reason ?? null,
            changed_by: userId,
          }),
        );
        student.updated_at = new Date();
        const updatedStudent = await manager
          .getRepository(Student)
          .save(student);
        return {
          record,
          row_version: updatedStudent.row_version,
        };
      } catch (error) {
        if (error instanceof QueryFailedError) {
          const driver = error.driverError as {
            code?: string;
            constraint?: string;
          };
          if (
            driver.code === '23505' &&
            driver.constraint === 'uq_student_status_effective'
          ) {
            throw new DuplicateStudentStatusDateException();
          }
        }
        throw error;
      }
    });
  }

  async getFeeRates(userId: string, id: string, query: BaseQueryDto) {
    const student = await this.students.findByIdForUser(userId, id);
    if (!student) throw new StudentNotFoundException();

    const [items, total] = await this.dataSource
      .getRepository(StudentFeeRate)
      .findAndCount({
        where: { student_id: id },
        order: { valid_from: 'DESC', created_at: 'DESC' },
        skip: query.skip,
        take: query.page_size,
      });
    return PaginatedResponse.of(items, total, query.page, query.page_size);
  }

  async addFeeRate(userId: string, id: string, dto: CreateStudentFeeRateDto) {
    return this.dataSource.transaction(async (manager) => {
      const student = await this.students.findForUpdate(userId, id, manager);
      if (!student) throw new StudentNotFoundException();
      if (student.row_version !== dto.row_version)
        throw new StudentVersionConflictException();

      const feeRepo = manager.getRepository(StudentFeeRate);
      const latest = await feeRepo.findOne({
        where: { student_id: student.id },
        order: { valid_from: 'DESC', created_at: 'DESC' },
      });

      if (latest) {
        if (dto.valid_from < latest.valid_from) {
          throw new StudentFeeRangeOverlapException();
        }
        if (dto.valid_from === latest.valid_from) {
          latest.amount = String(dto.amount);
          latest.reason = dto.reason ?? latest.reason;
          const savedRate = await feeRepo.save(latest);
          student.updated_at = new Date();
          const updatedStudent = await manager
            .getRepository(Student)
            .save(student);
          return {
            rate: savedRate,
            row_version: updatedStudent.row_version,
          };
        }
        latest.valid_to = dto.valid_from;
        await feeRepo.save(latest);
      }

      const savedRate = await feeRepo.save(
        feeRepo.create({
          student_id: student.id,
          amount: String(dto.amount),
          valid_from: dto.valid_from,
          valid_to: null,
          reason: dto.reason ?? null,
          created_by: userId,
        }),
      );
      student.updated_at = new Date();
      const updatedStudent = await manager.getRepository(Student).save(student);

      return {
        rate: savedRate,
        row_version: updatedStudent.row_version,
      };
    });
  }
}
