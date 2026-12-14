import { Injectable } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { DataSource, EntityManager } from 'typeorm';
import { BaseQueryDto } from '../../../common/dto/base-query.dto';
import { PaginatedResponse } from '../../../common/response/paginated-response';
import { DEFAULT_TIMEZONE } from '../../settings/constants/settings.constant';
import { StudentStatus } from '../../students/constants/students.constant';
import { StudentsService } from '../../students/services/students.service';
import {
  FeeSource,
  GenerationResult,
  LessonChangeType,
  LessonSource,
  LessonStatus,
} from '../constants/schedule.constant';
import {
  CancelLessonDto,
  CheckConflictDto,
  CreateManualLessonDto,
  CreateRecurringScheduleDto,
  GenerateLessonsDto,
  GenerationAttemptQueryDto,
  LessonQueryDto,
  RescheduleLessonDto,
  UpdateLessonDto,
  UpdateRecurringVersionDto,
} from '../dto/request/schedule.dto';
import { Lesson } from '../entities/lesson.entity';
import { LessonHistory } from '../entities/lesson-history.entity';
import { RecurringSchedule } from '../entities/recurring-schedule.entity';
import { ScheduleGenerationAttempt } from '../entities/schedule-generation-attempt.entity';
import {
  InvalidScheduleTimeRangeException,
  LessonFeeRequiredException,
  LessonInvalidStateException,
  LessonNotFoundException,
  RecurringScheduleNotFoundException,
  ScheduleTimeConflictException,
  ScheduleVersionConflictException,
} from '../exceptions/schedule.exception';

function toLocalYmd(date: Date): string {
  return date.toLocaleDateString('en-CA', { timeZone: DEFAULT_TIMEZONE });
}

function isoWeekday(ymd: string): number {
  const [y, m, d] = ymd.split('-').map(Number);
  const day = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  return day === 0 ? 7 : day;
}

function addDaysYmd(ymd: string, days: number): string {
  const [y, m, d] = ymd.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
}

function toVietnamDate(ymd: string, timeStr: string): Date {
  const hhmmss = timeStr.length === 5 ? `${timeStr}:00` : timeStr;
  return new Date(`${ymd}T${hhmmss}+07:00`);
}

function hashUserIdLock(userId: string): number {
  let hash = 0;
  for (let i = 0; i < userId.length; i++) {
    hash = (hash * 31 + userId.charCodeAt(i)) | 0;
  }
  return hash;
}

@Injectable()
export class ScheduleService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly studentsService: StudentsService,
  ) {}

  private async lockUserSchedule(
    userId: string,
    manager: EntityManager,
  ): Promise<void> {
    await manager.query('SELECT pg_advisory_xact_lock($1::bigint)', [
      hashUserIdLock(userId),
    ]);
  }

  private async findConflictingLessons(
    userId: string,
    startAt: Date,
    endAt: Date,
    excludeLessonId?: string,
    manager?: EntityManager,
  ): Promise<Lesson[]> {
    const repo = (manager ?? this.dataSource.manager).getRepository(Lesson);
    const qb = repo
      .createQueryBuilder('l')
      .where('l.user_id = :userId', { userId })
      .andWhere('l.status != :cancelled', { cancelled: LessonStatus.CANCELLED })
      .andWhere('l.start_at < :endAt AND l.end_at > :startAt', {
        startAt,
        endAt,
      });

    if (excludeLessonId) {
      qb.andWhere('l.id != :excludeLessonId', { excludeLessonId });
    }

    return qb.orderBy('l.start_at', 'ASC').getMany();
  }

  async checkConflicts(userId: string, dto: CheckConflictDto) {
    await this.studentsService.assertStudentOwned(userId, dto.student_id);
    const startAt = new Date(dto.start_at);
    const endAt = new Date(dto.end_at);
    if (!(endAt > startAt)) {
      throw new InvalidScheduleTimeRangeException();
    }
    const conflicts = await this.findConflictingLessons(
      userId,
      startAt,
      endAt,
      dto.exclude_lesson_id,
    );
    return {
      has_conflict: conflicts.length > 0,
      conflicts,
    };
  }

  async findLessons(userId: string, query: LessonQueryDto) {
    const from = new Date(query.from);
    const to = new Date(query.to);
    if (!(to > from)) {
      throw new InvalidScheduleTimeRangeException(
        'Khoảng thời gian to phải sau from',
      );
    }

    if (query.student_id) {
      await this.studentsService.assertStudentOwned(userId, query.student_id);
    }

    const qb = this.dataSource
      .getRepository(Lesson)
      .createQueryBuilder('l')
      .where('l.user_id = :userId', { userId })
      .andWhere('l.start_at >= :from AND l.start_at < :to', { from, to });

    if (query.student_id) {
      qb.andWhere('l.student_id = :studentId', {
        studentId: query.student_id,
      });
    }
    if (query.status) {
      qb.andWhere('l.status = :status', { status: query.status });
    }

    const lessons = await qb.orderBy('l.start_at', 'ASC').getMany();
    const ownedStudents = await this.studentsService.listBasicForUser(userId);
    const nameMap = new Map(ownedStudents.map((s) => [s.id, s.full_name]));

    return lessons.map((lesson) => ({
      ...lesson,
      student_name: nameMap.get(lesson.student_id) ?? 'Học sinh',
    }));
  }

  async findLessonById(userId: string, id: string) {
    const lesson = await this.dataSource
      .getRepository(Lesson)
      .findOneBy({ id, user_id: userId });
    if (!lesson) throw new LessonNotFoundException();
    const student = await this.studentsService.assertStudentOwned(
      userId,
      lesson.student_id,
    );
    return { ...lesson, student_name: student.full_name };
  }

  async getLessonHistory(userId: string, id: string, query: BaseQueryDto) {
    await this.findLessonById(userId, id);
    const [items, total] = await this.dataSource
      .getRepository(LessonHistory)
      .findAndCount({
        where: { lesson_id: id },
        order: { created_at: 'DESC' },
        skip: query.skip,
        take: query.page_size,
      });
    return PaginatedResponse.of(items, total, query.page, query.page_size);
  }

  async createManualLesson(userId: string, dto: CreateManualLessonDto) {
    const startAt = new Date(dto.start_at);
    const endAt = new Date(dto.end_at);
    if (!(endAt > startAt)) {
      throw new InvalidScheduleTimeRangeException();
    }

    const lessonDateYmd = toLocalYmd(startAt);
    const student = await this.studentsService.assertStudentOwned(
      userId,
      dto.student_id,
    );
    const effectiveFee = await this.studentsService.getEffectiveFeeForDate(
      userId,
      dto.student_id,
      lessonDateYmd,
    );

    const appliedFee =
      dto.applied_fee !== undefined
        ? dto.applied_fee
        : effectiveFee !== null
          ? Number(effectiveFee.amount)
          : null;

    if (appliedFee === null) {
      throw new LessonFeeRequiredException();
    }

    const requestKey = dto.request_key || randomUUID();

    return this.dataSource.transaction(async (manager) => {
      await this.lockUserSchedule(userId, manager);
      const lessonRepo = manager.getRepository(Lesson);

      const existingByReq = await lessonRepo.findOneBy({
        request_key: requestKey,
      });
      if (existingByReq) {
        return { ...existingByReq, student_name: student.full_name };
      }

      const conflicts = await this.findConflictingLessons(
        userId,
        startAt,
        endAt,
        undefined,
        manager,
      );
      if (conflicts.length > 0) {
        throw new ScheduleTimeConflictException();
      }

      const saved = await lessonRepo.save(
        lessonRepo.create({
          user_id: userId,
          student_id: dto.student_id,
          recurring_schedule_id: null,
          occurrence_key: null,
          source: LessonSource.MANUAL,
          start_at: startAt,
          end_at: endAt,
          status: LessonStatus.PENDING,
          fee_rate_id: effectiveFee?.id ?? null,
          base_fee: effectiveFee?.amount ?? null,
          applied_fee: String(appliedFee),
          fee_source:
            dto.applied_fee !== undefined &&
            dto.applied_fee !== Number(effectiveFee?.amount)
              ? FeeSource.OVERRIDE
              : FeeSource.DEFAULT,
          charge_amount: null,
          subject: dto.subject || null,
          lesson_content: dto.lesson_content || null,
          homework: dto.homework || null,
          notes: dto.notes || null,
          confirmed_at: null,
          schedule_revision: 1,
          request_key: requestKey,
        }),
      );

      return { ...saved, student_name: student.full_name };
    });
  }

  async updateLesson(userId: string, id: string, dto: UpdateLessonDto) {
    return this.dataSource.transaction(async (manager) => {
      const lessonRepo = manager.getRepository(Lesson);
      const lesson = await lessonRepo.findOne({
        where: { id, user_id: userId },
        lock: { mode: 'pessimistic_write' },
      });
      if (!lesson) throw new LessonNotFoundException();
      if (lesson.row_version !== dto.row_version)
        throw new ScheduleVersionConflictException();

      const beforeData = {
        subject: lesson.subject,
        lesson_content: lesson.lesson_content,
        homework: lesson.homework,
        notes: lesson.notes,
      };
      if (dto.subject !== undefined) lesson.subject = dto.subject || null;
      if (dto.lesson_content !== undefined)
        lesson.lesson_content = dto.lesson_content || null;
      if (dto.homework !== undefined) lesson.homework = dto.homework || null;
      if (dto.notes !== undefined) lesson.notes = dto.notes || null;
      const saved = await lessonRepo.save(lesson);

      await manager.getRepository(LessonHistory).save(
        manager.getRepository(LessonHistory).create({
          lesson_id: saved.id,
          actor_id: userId,
          change_type: LessonChangeType.UPDATE,
          before_data: beforeData,
          after_data: {
            subject: saved.subject,
            lesson_content: saved.lesson_content,
            homework: saved.homework,
            notes: saved.notes,
          },
          reason: null,
        }),
      );

      return saved;
    });
  }

  async rescheduleLesson(
    userId: string,
    id: string,
    dto: RescheduleLessonDto,
  ) {
    const startAt = new Date(dto.start_at);
    const endAt = new Date(dto.end_at);
    if (!(endAt > startAt)) {
      throw new InvalidScheduleTimeRangeException();
    }

    return this.dataSource.transaction(async (manager) => {
      await this.lockUserSchedule(userId, manager);
      const lessonRepo = manager.getRepository(Lesson);
      const lesson = await lessonRepo.findOne({
        where: { id, user_id: userId },
        lock: { mode: 'pessimistic_write' },
      });
      if (!lesson) throw new LessonNotFoundException();
      if (lesson.row_version !== dto.row_version)
        throw new ScheduleVersionConflictException();
      if (lesson.status !== LessonStatus.PENDING) {
        throw new LessonInvalidStateException(
          'Chỉ có thể chuyển lịch cho buổi học đang chờ',
        );
      }

      const conflicts = await this.findConflictingLessons(
        userId,
        startAt,
        endAt,
        lesson.id,
        manager,
      );
      if (conflicts.length > 0) {
        throw new ScheduleTimeConflictException();
      }

      const beforeData = {
        start_at: lesson.start_at,
        end_at: lesson.end_at,
        schedule_revision: lesson.schedule_revision,
      };

      lesson.start_at = startAt;
      lesson.end_at = endAt;
      lesson.schedule_revision += 1;
      const saved = await lessonRepo.save(lesson);

      await manager.getRepository(LessonHistory).save(
        manager.getRepository(LessonHistory).create({
          lesson_id: saved.id,
          actor_id: userId,
          change_type: LessonChangeType.RESCHEDULE,
          before_data: beforeData,
          after_data: {
            start_at: saved.start_at,
            end_at: saved.end_at,
            schedule_revision: saved.schedule_revision,
          },
          reason: dto.reason ?? null,
        }),
      );

      return saved;
    });
  }

  async cancelLesson(userId: string, id: string, dto: CancelLessonDto) {
    if (!dto.confirmed) {
      throw new LessonInvalidStateException('Cần xác nhận trước khi hủy buổi');
    }

    return this.dataSource.transaction(async (manager) => {
      const lessonRepo = manager.getRepository(Lesson);
      const lesson = await lessonRepo.findOne({
        where: { id, user_id: userId },
        lock: { mode: 'pessimistic_write' },
      });
      if (!lesson) throw new LessonNotFoundException();
      if (lesson.row_version !== dto.row_version)
        throw new ScheduleVersionConflictException();
      if (lesson.status !== LessonStatus.PENDING) {
        throw new LessonInvalidStateException(
          'Chỉ có thể hủy buổi học đang chờ',
        );
      }

      const beforeData = { status: lesson.status };
      lesson.status = LessonStatus.CANCELLED;
      lesson.charge_amount = null;
      const saved = await lessonRepo.save(lesson);

      await manager.getRepository(LessonHistory).save(
        manager.getRepository(LessonHistory).create({
          lesson_id: saved.id,
          actor_id: userId,
          change_type: LessonChangeType.CANCEL,
          before_data: beforeData,
          after_data: { status: saved.status },
          reason: dto.reason ?? null,
        }),
      );

      return saved;
    });
  }

  async getAllRecurringSchedules(userId: string, includeHistory = false) {
    const students = await this.studentsService.listBasicForUser(userId);
    if (!students.length) return [];

    const studentIds = students.map((s) => s.id);
    const nameMap = new Map(students.map((s) => [s.id, s.full_name]));
    const today = toLocalYmd(new Date());

    const qb = this.dataSource
      .getRepository(RecurringSchedule)
      .createQueryBuilder('rs')
      .where('rs.student_id IN (:...studentIds)', { studentIds });

    if (!includeHistory) {
      qb.andWhere('(rs.valid_to IS NULL OR rs.valid_to > :today)', { today });
    }

    const list = await qb
      .orderBy('rs.weekday', 'ASC')
      .addOrderBy('rs.start_time', 'ASC')
      .getMany();

    return list.map((item) => ({
      ...item,
      student_name: nameMap.get(item.student_id) ?? 'Học sinh',
    }));
  }

  async getStudentRecurringSchedules(
    userId: string,
    studentId: string,
    includeHistory = false,
  ) {
    const student = await this.studentsService.assertStudentOwned(
      userId,
      studentId,
    );
    const today = toLocalYmd(new Date());
    const qb = this.dataSource
      .getRepository(RecurringSchedule)
      .createQueryBuilder('rs')
      .where('rs.student_id = :studentId', { studentId });

    if (!includeHistory) {
      qb.andWhere('(rs.valid_to IS NULL OR rs.valid_to > :today)', { today });
    }

    const list = await qb
      .orderBy('rs.weekday', 'ASC')
      .addOrderBy('rs.start_time', 'ASC')
      .getMany();

    return list.map((item) => ({ ...item, student_name: student.full_name }));
  }

  async createRecurringSchedules(
    userId: string,
    studentId: string,
    dto: CreateRecurringScheduleDto,
  ) {
    await this.studentsService.assertStudentOwned(userId, studentId);
    for (const slot of dto.slots) {
      if (slot.end_time <= slot.start_time) {
        throw new InvalidScheduleTimeRangeException();
      }
    }
    if (dto.valid_to && dto.valid_to <= dto.valid_from) {
      throw new InvalidScheduleTimeRangeException(
        'Ngày kết thúc phải sau ngày bắt đầu hiệu lực',
      );
    }

    return this.dataSource.transaction(async (manager) => {
      await this.lockUserSchedule(userId, manager);
      const repo = manager.getRepository(RecurringSchedule);
      const created: RecurringSchedule[] = [];

      for (const slot of dto.slots) {
        const saved = await repo.save(
          repo.create({
            student_id: studentId,
            previous_id: null,
            series_key: randomUUID(),
            weekday: slot.weekday,
            start_time: slot.start_time,
            end_time: slot.end_time,
            valid_from: dto.valid_from,
            valid_to: dto.valid_to ?? null,
            notes: slot.notes ?? null,
          }),
        );
        created.push(saved);
      }

      return created;
    });
  }

  async updateRecurringVersion(
    userId: string,
    scheduleId: string,
    dto: UpdateRecurringVersionDto,
  ) {
    if (dto.end_time <= dto.start_time) {
      throw new InvalidScheduleTimeRangeException();
    }

    return this.dataSource.transaction(async (manager) => {
      await this.lockUserSchedule(userId, manager);
      const repo = manager.getRepository(RecurringSchedule);
      const existing = await repo.findOne({
        where: { id: scheduleId },
        lock: { mode: 'pessimistic_write' },
      });
      if (!existing || existing.id !== dto.expected_schedule_id) {
        throw new RecurringScheduleNotFoundException();
      }
      await this.studentsService.assertStudentOwned(userId, existing.student_id);

      if (dto.valid_from <= existing.valid_from) {
        throw new InvalidScheduleTimeRangeException(
          'Ngày hiệu lực mới phải sau ngày hiệu lực hiện tại',
        );
      }

      existing.valid_to = dto.valid_from;
      await repo.save(existing);

      return repo.save(
        repo.create({
          student_id: existing.student_id,
          previous_id: existing.id,
          series_key: existing.series_key,
          weekday: dto.weekday,
          start_time: dto.start_time,
          end_time: dto.end_time,
          valid_from: dto.valid_from,
          valid_to: dto.valid_to ?? null,
          notes: dto.notes ?? null,
        }),
      );
    });
  }

  async generateLessons(userId: string, dto: GenerateLessonsDto) {
    if (dto.to_date < dto.from_date) {
      throw new InvalidScheduleTimeRangeException(
        'to_date phải lớn hơn hoặc bằng from_date',
      );
    }

    const students = dto.student_id
      ? [await this.studentsService.assertStudentOwned(userId, dto.student_id)]
      : await this.studentsService.listBasicForUser(userId);

    if (!students.length) {
      return { created: 0, skipped: 0, conflicts: 0, failed: 0 };
    }

    const studentIds = students.map((s) => s.id);
    const schedules = await this.dataSource
      .getRepository(RecurringSchedule)
      .createQueryBuilder('rs')
      .where('rs.student_id IN (:...studentIds)', { studentIds })
      .andWhere('rs.valid_from <= :toDate', { toDate: dto.to_date })
      .andWhere('(rs.valid_to IS NULL OR rs.valid_to > :fromDate)', {
        fromDate: dto.from_date,
      })
      .getMany();

    const summary = { created: 0, skipped: 0, conflicts: 0, failed: 0 };

    for (const schedule of schedules) {
      let current =
        schedule.valid_from > dto.from_date
          ? schedule.valid_from
          : dto.from_date;

      while (current <= dto.to_date) {
        if (schedule.valid_to && current >= schedule.valid_to) break;

        if (isoWeekday(current) === schedule.weekday) {
          const occurrenceKey = `${schedule.series_key}:${current}`;
          const outcome = await this.tryGenerateOccurrence(
            userId,
            schedule,
            current,
            occurrenceKey,
          );
          if (outcome === GenerationResult.CREATED) summary.created += 1;
          else if (outcome === GenerationResult.SKIPPED) summary.skipped += 1;
          else if (outcome === GenerationResult.CONFLICT)
            summary.conflicts += 1;
          else summary.failed += 1;
        }

        current = addDaysYmd(current, 1);
      }
    }

    return summary;
  }

  async previewGenerateLessons(userId: string, dto: GenerateLessonsDto) {
    if (dto.to_date < dto.from_date) {
      throw new InvalidScheduleTimeRangeException(
        'to_date phải lớn hơn hoặc bằng from_date',
      );
    }

    const students = dto.student_id
      ? [await this.studentsService.assertStudentOwned(userId, dto.student_id)]
      : await this.studentsService.listBasicForUser(userId);

    if (!students.length) {
      return {
        summary: { will_create: 0, skipped: 0, conflicts: 0, failed: 0 },
        items: [],
      };
    }

    const studentMap = new Map(students.map((s) => [s.id, s.full_name]));
    const studentIds = students.map((s) => s.id);
    const schedules = await this.dataSource
      .getRepository(RecurringSchedule)
      .createQueryBuilder('rs')
      .where('rs.student_id IN (:...studentIds)', { studentIds })
      .andWhere('rs.valid_from <= :toDate', { toDate: dto.to_date })
      .andWhere('(rs.valid_to IS NULL OR rs.valid_to > :fromDate)', {
        fromDate: dto.from_date,
      })
      .getMany();

    const summary = { will_create: 0, skipped: 0, conflicts: 0, failed: 0 };
    const items: {
      student_id: string;
      student_name: string;
      date: string;
      start_time: string;
      end_time: string;
      applied_fee: number | null;
      status: 'WILL_CREATE' | 'SKIPPED' | 'CONFLICT' | 'FAILED';
      reason: string | null;
    }[] = [];
    const plannedSlots: { startAt: Date; endAt: Date }[] = [];
    const lessonRepo = this.dataSource.getRepository(Lesson);

    for (const schedule of schedules) {
      let current =
        schedule.valid_from > dto.from_date
          ? schedule.valid_from
          : dto.from_date;

      while (current <= dto.to_date) {
        if (schedule.valid_to && current >= schedule.valid_to) break;

        if (isoWeekday(current) === schedule.weekday) {
          const occurrenceKey = `${schedule.series_key}:${current}`;
          const startAt = toVietnamDate(current, schedule.start_time);
          const endAt = toVietnamDate(current, schedule.end_time);
          const studentName =
            studentMap.get(schedule.student_id) ?? 'Học sinh';

          const existing = await lessonRepo.findOneBy({
            occurrence_key: occurrenceKey,
          });
          if (existing) {
            summary.skipped += 1;
            items.push({
              student_id: schedule.student_id,
              student_name: studentName,
              date: current,
              start_time: schedule.start_time.slice(0, 5),
              end_time: schedule.end_time.slice(0, 5),
              applied_fee: Number(existing.applied_fee),
              status: 'SKIPPED',
              reason: 'Buổi học đã tồn tại',
            });
            current = addDaysYmd(current, 1);
            continue;
          }

          const status = await this.studentsService.getStatusForDate(
            userId,
            schedule.student_id,
            current,
          );
          if (status !== StudentStatus.ACTIVE) {
            summary.skipped += 1;
            items.push({
              student_id: schedule.student_id,
              student_name: studentName,
              date: current,
              start_time: schedule.start_time.slice(0, 5),
              end_time: schedule.end_time.slice(0, 5),
              applied_fee: null,
              status: 'SKIPPED',
              reason: `Học sinh đang ở trạng thái ${status}`,
            });
            current = addDaysYmd(current, 1);
            continue;
          }

          const effectiveFee = await this.studentsService.getEffectiveFeeForDate(
            userId,
            schedule.student_id,
            current,
          );
          if (!effectiveFee) {
            summary.failed += 1;
            items.push({
              student_id: schedule.student_id,
              student_name: studentName,
              date: current,
              start_time: schedule.start_time.slice(0, 5),
              end_time: schedule.end_time.slice(0, 5),
              applied_fee: null,
              status: 'FAILED',
              reason: 'Chưa thiết lập mức học phí hiệu lực',
            });
            current = addDaysYmd(current, 1);
            continue;
          }

          const dbConflicts = await this.findConflictingLessons(
            userId,
            startAt,
            endAt,
          );
          const batchConflict = plannedSlots.some(
            (slot) => slot.startAt < endAt && slot.endAt > startAt,
          );
          if (dbConflicts.length > 0 || batchConflict) {
            summary.conflicts += 1;
            items.push({
              student_id: schedule.student_id,
              student_name: studentName,
              date: current,
              start_time: schedule.start_time.slice(0, 5),
              end_time: schedule.end_time.slice(0, 5),
              applied_fee: Number(effectiveFee.amount),
              status: 'CONFLICT',
              reason: 'Trùng giờ với buổi học khác',
            });
            current = addDaysYmd(current, 1);
            continue;
          }

          plannedSlots.push({ startAt, endAt });
          summary.will_create += 1;
          items.push({
            student_id: schedule.student_id,
            student_name: studentName,
            date: current,
            start_time: schedule.start_time.slice(0, 5),
            end_time: schedule.end_time.slice(0, 5),
            applied_fee: Number(effectiveFee.amount),
            status: 'WILL_CREATE',
            reason: null,
          });
        }

        current = addDaysYmd(current, 1);
      }
    }

    items.sort((a, b) =>
      `${a.date}T${a.start_time}`.localeCompare(`${b.date}T${b.start_time}`),
    );
    return { summary, items };
  }

  private async tryGenerateOccurrence(
    userId: string,
    schedule: RecurringSchedule,
    dateYmd: string,
    occurrenceKey: string,
  ): Promise<GenerationResult> {
    const startAt = toVietnamDate(dateYmd, schedule.start_time);
    const endAt = toVietnamDate(dateYmd, schedule.end_time);

    const status = await this.studentsService.getStatusForDate(
      userId,
      schedule.student_id,
      dateYmd,
    );
    const effectiveFee = await this.studentsService.getEffectiveFeeForDate(
      userId,
      schedule.student_id,
      dateYmd,
    );

    return this.dataSource.transaction(async (manager) => {
      await this.lockUserSchedule(userId, manager);
      const lessonRepo = manager.getRepository(Lesson);
      const attemptRepo = manager.getRepository(ScheduleGenerationAttempt);

      const existing = await lessonRepo.findOneBy({
        occurrence_key: occurrenceKey,
      });
      if (existing) {
        await attemptRepo.save(
          attemptRepo.create({
            recurring_schedule_id: schedule.id,
            occurrence_key: occurrenceKey,
            lesson_id: existing.id,
            result: GenerationResult.SKIPPED,
            reason: 'Buổi học đã tồn tại',
          }),
        );
        return GenerationResult.SKIPPED;
      }

      if (status !== StudentStatus.ACTIVE) {
        await attemptRepo.save(
          attemptRepo.create({
            recurring_schedule_id: schedule.id,
            occurrence_key: occurrenceKey,
            lesson_id: null,
            result: GenerationResult.SKIPPED,
            reason: `Học sinh đang ở trạng thái ${status}`,
          }),
        );
        return GenerationResult.SKIPPED;
      }

      if (!effectiveFee) {
        await attemptRepo.save(
          attemptRepo.create({
            recurring_schedule_id: schedule.id,
            occurrence_key: occurrenceKey,
            lesson_id: null,
            result: GenerationResult.FAILED,
            reason: 'Chưa thiết lập mức học phí hiệu lực',
          }),
        );
        return GenerationResult.FAILED;
      }

      const conflicts = await this.findConflictingLessons(
        userId,
        startAt,
        endAt,
        undefined,
        manager,
      );
      if (conflicts.length > 0) {
        await attemptRepo.save(
          attemptRepo.create({
            recurring_schedule_id: schedule.id,
            occurrence_key: occurrenceKey,
            lesson_id: null,
            result: GenerationResult.CONFLICT,
            reason: 'Trùng giờ với buổi học khác',
          }),
        );
        return GenerationResult.CONFLICT;
      }

      const saved = await lessonRepo.save(
        lessonRepo.create({
          user_id: userId,
          student_id: schedule.student_id,
          recurring_schedule_id: schedule.id,
          occurrence_key: occurrenceKey,
          source: LessonSource.RECURRING,
          start_at: startAt,
          end_at: endAt,
          status: LessonStatus.PENDING,
          fee_rate_id: effectiveFee.id,
          base_fee: effectiveFee.amount,
          applied_fee: effectiveFee.amount,
          fee_source: FeeSource.DEFAULT,
          charge_amount: null,
          notes: schedule.notes,
          confirmed_at: null,
          schedule_revision: 1,
          request_key: randomUUID(),
        }),
      );

      await attemptRepo.save(
        attemptRepo.create({
          recurring_schedule_id: schedule.id,
          occurrence_key: occurrenceKey,
          lesson_id: saved.id,
          result: GenerationResult.CREATED,
          reason: null,
        }),
      );
      return GenerationResult.CREATED;
    });
  }

  async getGenerationAttempts(userId: string, query: GenerationAttemptQueryDto) {
    const students = await this.studentsService.listBasicForUser(userId);
    if (!students.length) {
      return PaginatedResponse.of([], 0, query.page, query.page_size);
    }

    const qb = this.dataSource
      .getRepository(ScheduleGenerationAttempt)
      .createQueryBuilder('a')
      .innerJoin(
        RecurringSchedule,
        'rs',
        'rs.id = a.recurring_schedule_id',
      )
      .where('rs.student_id IN (:...studentIds)', {
        studentIds: students.map((s) => s.id),
      });

    if (query.student_id) {
      await this.studentsService.assertStudentOwned(userId, query.student_id);
      qb.andWhere('rs.student_id = :studentId', {
        studentId: query.student_id,
      });
    }
    if (query.result) {
      qb.andWhere('a.result = :result', { result: query.result });
    }

    const [items, total] = await qb
      .orderBy('a.attempted_at', 'DESC')
      .skip(query.skip)
      .take(query.page_size)
      .getManyAndCount();

    return PaginatedResponse.of(items, total, query.page, query.page_size);
  }

  async findPendingConfirmationLessons(
    userId: string,
    query: {
      ended_before?: string;
      student_id?: string;
      page: number;
      page_size: number;
      skip: number;
    },
  ) {
    const cutoff = query.ended_before
      ? new Date(query.ended_before)
      : new Date();
    if (query.student_id) {
      await this.studentsService.assertStudentOwned(userId, query.student_id);
    }

    const qb = this.dataSource
      .getRepository(Lesson)
      .createQueryBuilder('l')
      .where('l.user_id = :userId', { userId })
      .andWhere('l.status = :status', { status: LessonStatus.PENDING })
      .andWhere('l.end_at <= :cutoff', { cutoff });

    if (query.student_id) {
      qb.andWhere('l.student_id = :studentId', {
        studentId: query.student_id,
      });
    }

    const [items, total] = await qb
      .orderBy('l.start_at', 'DESC')
      .skip(query.skip)
      .take(query.page_size)
      .getManyAndCount();

    const ownedStudents = await this.studentsService.listBasicForUser(userId);
    const nameMap = new Map(ownedStudents.map((s) => [s.id, s.full_name]));

    return PaginatedResponse.of(
      items.map((item) => ({
        ...item,
        student_name: nameMap.get(item.student_id) ?? 'Học sinh',
      })),
      total,
      query.page,
      query.page_size,
    );
  }

  async withLockedOwnedLesson<T>(
    userId: string,
    lessonId: string,
    expectedRowVersion: number,
    handler: (lesson: Lesson, manager: EntityManager) => Promise<T>,
  ): Promise<T> {
    return this.dataSource.transaction(async (manager) => {
      await this.lockUserSchedule(userId, manager);
      const lessonRepo = manager.getRepository(Lesson);
      const lesson = await lessonRepo.findOne({
        where: { id: lessonId, user_id: userId },
        lock: { mode: 'pessimistic_write' },
      });
      if (!lesson) {
        throw new LessonNotFoundException();
      }
      if (lesson.row_version !== expectedRowVersion) {
        throw new ScheduleVersionConflictException();
      }
      return handler(lesson, manager);
    });
  }

  async saveLessonAndHistory(
    userId: string,
    manager: EntityManager,
    lesson: Lesson,
    history?: {
      change_type: LessonChangeType;
      before_data: Record<string, unknown>;
      after_data: Record<string, unknown>;
      reason?: string | null;
    },
  ) {
    const saved = await manager.getRepository(Lesson).save(lesson);
    if (history) {
      await manager.getRepository(LessonHistory).save(
        manager.getRepository(LessonHistory).create({
          lesson_id: saved.id,
          actor_id: userId,
          change_type: history.change_type,
          before_data: history.before_data,
          after_data: history.after_data,
          reason: history.reason ?? null,
        }),
      );
    }
    const student = await this.studentsService.assertStudentOwned(
      userId,
      saved.student_id,
    );
    return { ...saved, student_name: student.full_name };
  }

  async findLessonsInRange(
    userId: string,
    from: Date,
    to: Date,
    studentId?: string,
  ): Promise<Lesson[]> {
    const qb = this.dataSource
      .getRepository(Lesson)
      .createQueryBuilder('l')
      .where('l.user_id = :userId', { userId })
      .andWhere('l.start_at >= :from AND l.start_at < :to', { from, to });

    if (studentId) {
      qb.andWhere('l.student_id = :studentId', { studentId });
    }

    return qb.orderBy('l.start_at', 'ASC').getMany();
  }
}
