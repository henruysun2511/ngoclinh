import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, Repository } from 'typeorm';
import { StudentSortBy, StudentStatus } from '../constants/students.constant';
import { DuplicateCheckDto, StudentQueryDto } from '../dto/request/students.dto';
import { Student } from '../entities/student.entity';
import { StudentFeeRate } from '../entities/student-fee-rate.entity';
import { StudentStatusHistory } from '../entities/student-status-history.entity';

export interface StudentWithCurrent extends Student {
  current_status: StudentStatus;
  current_fee_amount: string | null;
}

@Injectable()
export class StudentRepository {
  constructor(
    @InjectRepository(Student) private readonly repo: Repository<Student>,
  ) {}

  private getRepo(manager?: EntityManager): Repository<Student> {
    return manager ? manager.getRepository(Student) : this.repo;
  }

  findByIdForUser(
    userId: string,
    id: string,
    manager?: EntityManager,
  ): Promise<Student | null> {
    return this.getRepo(manager).findOneBy({ id, user_id: userId });
  }

  findForUpdate(
    userId: string,
    id: string,
    manager: EntityManager,
  ): Promise<Student | null> {
    return this.getRepo(manager)
      .createQueryBuilder('s')
      .where('s.id = :id AND s.user_id = :userId', { id, userId })
      .setLock('pessimistic_write')
      .getOne();
  }

  async findDuplicates(
    userId: string,
    dto: DuplicateCheckDto,
  ): Promise<Student[]> {
    const qb = this.repo
      .createQueryBuilder('s')
      .where('s.user_id = :userId', { userId });

    const orClauses: string[] = ['LOWER(s.full_name) = LOWER(:fullName)'];
    const params: Record<string, string> = { fullName: dto.full_name };

    if (dto.student_phone) {
      orClauses.push('s.student_phone = :studentPhone');
      params.studentPhone = dto.student_phone;
    }
    if (dto.guardian_phone) {
      orClauses.push('s.guardian_phone = :guardianPhone');
      params.guardianPhone = dto.guardian_phone;
    }
    if (dto.student_email) {
      orClauses.push('LOWER(s.student_email) = LOWER(:studentEmail)');
      params.studentEmail = dto.student_email;
    }
    if (dto.guardian_email) {
      orClauses.push('LOWER(s.guardian_email) = LOWER(:guardianEmail)');
      params.guardianEmail = dto.guardian_email;
    }

    return qb
      .andWhere(`(${orClauses.join(' OR ')})`, params)
      .orderBy('s.created_at', 'DESC')
      .limit(5)
      .getMany();
  }

  async findList(
    userId: string,
    filters: StudentQueryDto,
    todayYmd: string,
  ): Promise<[StudentWithCurrent[], number]> {
    const statusSubquery = `(
      SELECT ssh.status
      FROM student_status_history ssh
      WHERE ssh.student_id = s.id AND ssh.effective_from <= :today
      ORDER BY ssh.effective_from DESC, ssh.created_at DESC
      LIMIT 1
    )`;

    const feeSubquery = `(
      SELECT sfr.amount
      FROM student_fee_rates sfr
      WHERE sfr.student_id = s.id
        AND sfr.valid_from <= :today
        AND (sfr.valid_to IS NULL OR sfr.valid_to > :today)
      ORDER BY sfr.valid_from DESC, sfr.created_at DESC
      LIMIT 1
    )`;

    const qb = this.repo
      .createQueryBuilder('s')
      .addSelect(`COALESCE(${statusSubquery}, 'ACTIVE')`, 'current_status')
      .addSelect(feeSubquery, 'current_fee_amount')
      .where('s.user_id = :userId', { userId })
      .setParameter('today', todayYmd);

    if (filters.q) {
      const escaped = filters.q.replace(/[!%_]/g, (c) => `!${c}`);
      qb.andWhere(
        `(
          s.full_name ILIKE :search ESCAPE '!'
          OR s.class_name ILIKE :search ESCAPE '!'
          OR s.student_phone ILIKE :search ESCAPE '!'
          OR s.guardian_name ILIKE :search ESCAPE '!'
          OR s.guardian_phone ILIKE :search ESCAPE '!'
          OR s.student_email ILIKE :search ESCAPE '!'
          OR s.guardian_email ILIKE :search ESCAPE '!'
        )`,
        { search: `%${escaped}%` },
      );
    }

    if (filters.status) {
      qb.andWhere(`COALESCE(${statusSubquery}, 'ACTIVE') = :status`, {
        status: filters.status,
      });
    }

    const sortColumn =
      filters.sort_by === StudentSortBy.FULL_NAME
        ? 's.full_name'
        : 's.created_at';

    qb.orderBy(sortColumn, filters.sort_order).addOrderBy('s.id', 'ASC');

    const total = await qb.getCount();
    const { entities, raw } = await qb
      .skip(filters.skip)
      .take(filters.page_size)
      .getRawAndEntities();

    const items: StudentWithCurrent[] = entities.map((entity, index) => {
      const row = raw[index] as {
        current_status?: StudentStatus;
        current_fee_amount?: string | null;
      };
      return Object.assign(entity, {
        current_status: row?.current_status ?? StudentStatus.ACTIVE,
        current_fee_amount: row?.current_fee_amount ?? null,
      });
    });

    return [items, total];
  }

  async getCurrentStatus(
    studentId: string,
    todayYmd: string,
    manager?: EntityManager,
  ): Promise<StudentStatus> {
    const repo = manager
      ? manager.getRepository(StudentStatusHistory)
      : this.repo.manager.getRepository(StudentStatusHistory);
    const latest = await repo
      .createQueryBuilder('ssh')
      .where('ssh.student_id = :studentId', { studentId })
      .andWhere('ssh.effective_from <= :today', { today: todayYmd })
      .orderBy('ssh.effective_from', 'DESC')
      .addOrderBy('ssh.created_at', 'DESC')
      .getOne();
    return latest?.status ?? StudentStatus.ACTIVE;
  }

  async getCurrentFeeAmount(
    studentId: string,
    todayYmd: string,
    manager?: EntityManager,
  ): Promise<string | null> {
    const current = await this.getEffectiveFeeRate(studentId, todayYmd, manager);
    return current?.amount ?? null;
  }

  async getEffectiveFeeRate(
    studentId: string,
    dateYmd: string,
    manager?: EntityManager,
  ): Promise<StudentFeeRate | null> {
    const repo = manager
      ? manager.getRepository(StudentFeeRate)
      : this.repo.manager.getRepository(StudentFeeRate);
    return repo
      .createQueryBuilder('sfr')
      .where('sfr.student_id = :studentId', { studentId })
      .andWhere('sfr.valid_from <= :dateYmd', { dateYmd })
      .andWhere('(sfr.valid_to IS NULL OR sfr.valid_to > :dateYmd)', {
        dateYmd,
      })
      .orderBy('sfr.valid_from', 'DESC')
      .addOrderBy('sfr.created_at', 'DESC')
      .getOne();
  }

  findAllForUser(userId: string): Promise<Student[]> {
    return this.repo.find({
      where: { user_id: userId },
      order: { full_name: 'ASC' },
    });
  }
}
