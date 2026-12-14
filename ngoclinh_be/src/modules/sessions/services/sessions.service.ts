import { Injectable } from '@nestjs/common';
import {
  FeeSource,
  LessonChangeType,
  LessonStatus,
} from '../../schedule/constants/schedule.constant';
import { Lesson } from '../../schedule/entities/lesson.entity';
import { ScheduleService } from '../../schedule/services/schedule.service';
import { DEFAULT_TIMEZONE } from '../../settings/constants/settings.constant';
import { TuitionService } from '../../tuition/services/tuition.service';
import {
  AdjustLessonStatusDto,
  ConfirmLessonDto,
  PendingConfirmationQueryDto,
  PreviewLessonFeeDto,
  PreviewStatusAdjustmentDto,
  UpdateLessonFeeDto,
  UpdateLessonNotesDto,
} from '../dto/request/sessions.dto';
import {
  SessionBillingPeriodClosedException,
  SessionInvalidStatusTransitionException,
} from '../exceptions/sessions.exception';

@Injectable()
export class SessionsService {
  constructor(
    private readonly scheduleService: ScheduleService,
    private readonly tuitionService: TuitionService,
  ) {}

  private computeChargeAmount(
    status: LessonStatus,
    appliedFee: string,
  ): string | null {
    if (status === LessonStatus.TAUGHT) return appliedFee;
    if (status === LessonStatus.ABSENT) return '0';
    if (status === LessonStatus.CANCELLED) return '0';
    return null;
  }

  private async assertBillingPeriodOpen(
    userId: string,
    lesson: Lesson,
  ): Promise<void> {
    const lessonDateYmd = lesson.start_at.toLocaleDateString('en-CA', {
      timeZone: DEFAULT_TIMEZONE,
    });
    const closed = await this.tuitionService.isDateInClosedPeriod(
      userId,
      lesson.student_id,
      lessonDateYmd,
    );
    if (closed) {
      throw new SessionBillingPeriodClosedException();
    }
  }

  async listPendingConfirmation(
    userId: string,
    query: PendingConfirmationQueryDto,
  ) {
    return this.scheduleService.findPendingConfirmationLessons(userId, {
      ended_before: query.ended_before,
      student_id: query.student_id,
      page: query.page,
      page_size: query.page_size,
      skip: query.skip,
    });
  }

  async confirmLesson(userId: string, lessonId: string, dto: ConfirmLessonDto) {
    return this.scheduleService.withLockedOwnedLesson(
      userId,
      lessonId,
      dto.row_version,
      async (lesson, manager) => {
        if (lesson.status === dto.status) {
          return this.scheduleService.saveLessonAndHistory(
            userId,
            manager,
            lesson,
          );
        }

        if (lesson.status !== LessonStatus.PENDING) {
          throw new SessionInvalidStatusTransitionException(
            'Buổi học đã được xác nhận hoặc đã hủy; vui lòng dùng điều chỉnh trạng thái',
          );
        }

        await this.assertBillingPeriodOpen(userId, lesson);

        const beforeData = {
          status: lesson.status,
          charge_amount: lesson.charge_amount,
          notes: lesson.notes,
        };

        lesson.status = dto.status;
        lesson.confirmed_at = new Date();
        lesson.charge_amount = this.computeChargeAmount(
          dto.status,
          lesson.applied_fee,
        );
        if (dto.notes !== undefined) {
          lesson.notes = dto.notes || null;
        }

        return this.scheduleService.saveLessonAndHistory(
          userId,
          manager,
          lesson,
          {
            change_type: LessonChangeType.STATUS,
            before_data: beforeData,
            after_data: {
              status: lesson.status,
              charge_amount: lesson.charge_amount,
              notes: lesson.notes,
            },
            reason: dto.reason ?? null,
          },
        );
      },
    );
  }

  async previewStatusAdjustment(
    userId: string,
    lessonId: string,
    dto: PreviewStatusAdjustmentDto,
  ) {
    const lesson = await this.scheduleService.findLessonById(userId, lessonId);
    if (lesson.status === LessonStatus.PENDING) {
      throw new SessionInvalidStatusTransitionException(
        'Buổi học đang chờ dạy, vui lòng dùng thao tác xác nhận buổi học',
      );
    }

    const afterCharge = this.computeChargeAmount(dto.status, lesson.applied_fee);
    return {
      lesson_id: lesson.id,
      before_status: lesson.status,
      after_status: dto.status,
      before_charge_amount: lesson.charge_amount ?? '0',
      after_charge_amount: afterCharge ?? '0',
    };
  }

  async adjustLessonStatus(
    userId: string,
    lessonId: string,
    dto: AdjustLessonStatusDto,
  ) {
    return this.scheduleService.withLockedOwnedLesson(
      userId,
      lessonId,
      dto.row_version,
      async (lesson, manager) => {
        if (lesson.status === LessonStatus.PENDING) {
          throw new SessionInvalidStatusTransitionException(
            'Buổi học đang chờ dạy, vui lòng dùng thao tác xác nhận buổi học',
          );
        }

        await this.assertBillingPeriodOpen(userId, lesson);

        if (lesson.status === dto.status) {
          return this.scheduleService.saveLessonAndHistory(
            userId,
            manager,
            lesson,
          );
        }

        const beforeData = {
          status: lesson.status,
          charge_amount: lesson.charge_amount,
        };

        lesson.status = dto.status;
        lesson.charge_amount = this.computeChargeAmount(
          dto.status,
          lesson.applied_fee,
        );
        if (dto.status !== LessonStatus.CANCELLED && !lesson.confirmed_at) {
          lesson.confirmed_at = new Date();
        }

        return this.scheduleService.saveLessonAndHistory(
          userId,
          manager,
          lesson,
          {
            change_type: LessonChangeType.STATUS,
            before_data: beforeData,
            after_data: {
              status: lesson.status,
              charge_amount: lesson.charge_amount,
            },
            reason: dto.reason,
          },
        );
      },
    );
  }

  async updateLessonNotes(
    userId: string,
    lessonId: string,
    dto: UpdateLessonNotesDto,
  ) {
    return this.scheduleService.withLockedOwnedLesson(
      userId,
      lessonId,
      dto.row_version,
      async (lesson, manager) => {
        const beforeData = {
          subject: lesson.subject,
          lesson_content: lesson.lesson_content,
          homework: lesson.homework,
          notes: lesson.notes,
        };

        const nextSubject =
          dto.subject !== undefined ? dto.subject || null : lesson.subject;
        const nextContent =
          dto.lesson_content !== undefined
            ? dto.lesson_content || null
            : lesson.lesson_content;
        const nextHomework =
          dto.homework !== undefined ? dto.homework || null : lesson.homework;
        const nextNotes =
          dto.notes !== undefined ? dto.notes || null : lesson.notes;

        if (
          beforeData.subject === nextSubject &&
          beforeData.lesson_content === nextContent &&
          beforeData.homework === nextHomework &&
          beforeData.notes === nextNotes
        ) {
          return this.scheduleService.saveLessonAndHistory(
            userId,
            manager,
            lesson,
          );
        }

        lesson.subject = nextSubject;
        lesson.lesson_content = nextContent;
        lesson.homework = nextHomework;
        lesson.notes = nextNotes;

        return this.scheduleService.saveLessonAndHistory(
          userId,
          manager,
          lesson,
          {
            change_type: LessonChangeType.NOTE,
            before_data: beforeData,
            after_data: {
              subject: nextSubject,
              lesson_content: nextContent,
              homework: nextHomework,
              notes: nextNotes,
            },
            reason: null,
          },
        );
      },
    );
  }

  async previewLessonFee(
    userId: string,
    lessonId: string,
    dto: PreviewLessonFeeDto,
  ) {
    const lesson = await this.scheduleService.findLessonById(userId, lessonId);
    if (lesson.status === LessonStatus.CANCELLED) {
      throw new SessionInvalidStatusTransitionException(
        'Không thể điều chỉnh học phí cho buổi học đã hủy',
      );
    }

    const afterFee = String(dto.applied_fee);
    const afterCharge = this.computeChargeAmount(lesson.status, afterFee);

    return {
      lesson_id: lesson.id,
      status: lesson.status,
      before_applied_fee: lesson.applied_fee,
      after_applied_fee: afterFee,
      before_charge_amount: lesson.charge_amount,
      after_charge_amount: afterCharge,
    };
  }

  async updateLessonFee(
    userId: string,
    lessonId: string,
    dto: UpdateLessonFeeDto,
  ) {
    return this.scheduleService.withLockedOwnedLesson(
      userId,
      lessonId,
      dto.row_version,
      async (lesson, manager) => {
        if (lesson.status === LessonStatus.CANCELLED) {
          throw new SessionInvalidStatusTransitionException(
            'Không thể điều chỉnh học phí cho buổi học đã hủy',
          );
        }

        await this.assertBillingPeriodOpen(userId, lesson);

        const beforeData = {
          applied_fee: lesson.applied_fee,
          fee_source: lesson.fee_source,
          charge_amount: lesson.charge_amount,
        };

        const nextFee = String(dto.applied_fee);
        lesson.applied_fee = nextFee;
        lesson.fee_source = FeeSource.OVERRIDE;
        lesson.charge_amount = this.computeChargeAmount(lesson.status, nextFee);

        return this.scheduleService.saveLessonAndHistory(
          userId,
          manager,
          lesson,
          {
            change_type: LessonChangeType.FEE,
            before_data: beforeData,
            after_data: {
              applied_fee: lesson.applied_fee,
              fee_source: lesson.fee_source,
              charge_amount: lesson.charge_amount,
            },
            reason: dto.reason,
          },
        );
      },
    );
  }
}
