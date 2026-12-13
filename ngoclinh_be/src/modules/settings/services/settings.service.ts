import {
  BadRequestException,
  ConflictException,
  Injectable,
} from '@nestjs/common';
import { DataSource, EntityManager } from 'typeorm';
import { BaseQueryDto } from '../../../common/dto/base-query.dto';
import { PaginatedResponse } from '../../../common/response/paginated-response';
import {
  BillingDueRule,
  BillingPeriodMode,
  DEFAULT_TIMEZONE,
  ReminderChannel,
  ReminderType,
} from '../constants/settings.constant';
import {
  BillingPreviewDto,
  CreateBillingVersionDto,
  CreateTuitionTemplateVersionDto,
  ResetTuitionTemplateDto,
  TuitionTemplatePreviewDto,
  UpdateReminderDto,
} from '../dto/request/settings.dto';
import { BillingSetting } from '../entities/billing-setting.entity';
import { ReminderSetting } from '../entities/reminder-setting.entity';
import { TuitionTemplate } from '../entities/tuition-template.entity';

const DEFAULT_TEMPLATE = {
  title: 'Phiếu tổng kết học phí',
  teacher_display_name: 'Cô Ngọc Linh · Sổ gia sư',
  payment_instructions:
    'Phụ huynh vui lòng thanh toán đúng hạn và ghi rõ tên học sinh khi chuyển khoản.',
  display_options: {
    show_previous_debt: true,
    show_lesson_notes: true,
    show_unit_price: true,
  },
};

function todayYmd(): string {
  return new Date().toLocaleDateString('en-CA', {
    timeZone: DEFAULT_TIMEZONE,
  });
}

function addDaysYmd(ymd: string, days: number): string {
  const [y, m, d] = ymd.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return dt.toISOString().slice(0, 10);
}

function computeDueDate(
  closeYmd: string,
  dueRule: BillingDueRule,
  dueValue: number,
): { dueDate: string; warning?: string } {
  if (dueRule === BillingDueRule.DAYS_AFTER_CLOSE) {
    return { dueDate: addDaysYmd(closeYmd, dueValue) };
  }
  const [y, m] = closeYmd.split('-').map(Number);
  const lastDayOfMonth = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const clampedDay = Math.min(dueValue, lastDayOfMonth);
  const candidate = `${y}-${String(m).padStart(2, '0')}-${String(clampedDay).padStart(2, '0')}`;
  if (candidate < closeYmd) {
    const nextMonthLastDay = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
    const nextClamped = Math.min(dueValue, nextMonthLastDay);
    const nextDate = new Date(Date.UTC(y, m, nextClamped));
    return {
      dueDate: nextDate.toISOString().slice(0, 10),
      warning:
        'Ngày cố định nhỏ hơn ngày chốt nên hạn thanh toán được chuyển sang tháng kế tiếp.',
    };
  }
  return {
    dueDate: candidate,
    ...(dueValue > lastDayOfMonth
      ? { warning: `Tháng này chỉ có ${lastDayOfMonth} ngày nên hạn được chốt vào ngày cuối tháng.` }
      : {}),
  };
}

@Injectable()
export class SettingsService {
  constructor(private readonly dataSource: DataSource) {}

  private validateBillingRule(dueRule: BillingDueRule, dueValue: number): void {
    if (
      dueRule === BillingDueRule.FIXED_DAY &&
      (dueValue < 1 || dueValue > 31)
    ) {
      throw new BadRequestException(
        'Ngày cố định trong tháng phải nằm trong khoảng 1–31',
      );
    }
    if (
      dueRule === BillingDueRule.DAYS_AFTER_CLOSE &&
      (dueValue < 0 || dueValue > 365)
    ) {
      throw new BadRequestException(
        'Số ngày sau khi chốt phải nằm trong khoảng 0–365',
      );
    }
  }

  private async ensureBillingDefault(
    userId: string,
    manager: EntityManager,
  ): Promise<BillingSetting> {
    const repo = manager.getRepository(BillingSetting);
    const existing = await repo.findOne({
      where: { user_id: userId },
      order: { valid_from: 'DESC', created_at: 'DESC' },
    });
    if (existing) return existing;

    return repo.save(
      repo.create({
        user_id: userId,
        valid_from: todayYmd(),
        valid_to: null,
        timezone: DEFAULT_TIMEZONE,
        period_mode: BillingPeriodMode.CALENDAR_MONTH,
        due_rule: BillingDueRule.DAYS_AFTER_CLOSE,
        due_value: 7,
      }),
    );
  }

  private async ensureReminderDefaults(
    userId: string,
    manager: EntityManager,
  ): Promise<ReminderSetting[]> {
    const repo = manager.getRepository(ReminderSetting);
    const existing = await repo.find({
      where: { user_id: userId },
      order: { type: 'ASC' },
    });
    const existingTypes = new Set(existing.map((r) => r.type));

    const defaults: Array<Partial<ReminderSetting>> = [
      {
        user_id: userId,
        type: ReminderType.BEFORE_LESSON,
        channel: ReminderChannel.IN_APP,
        is_enabled: true,
        offset_minutes: 30,
        repeat_minutes: null,
        billing_day: null,
        local_time: null,
        late_reminder_enabled: false,
      },
      {
        user_id: userId,
        type: ReminderType.CONFIRM_LESSON,
        channel: ReminderChannel.IN_APP,
        is_enabled: true,
        offset_minutes: 15,
        repeat_minutes: null,
        billing_day: null,
        local_time: null,
        late_reminder_enabled: false,
      },
      {
        user_id: userId,
        type: ReminderType.BILLING,
        channel: ReminderChannel.IN_APP,
        is_enabled: true,
        offset_minutes: null,
        repeat_minutes: null,
        billing_day: 1,
        local_time: '08:00:00',
        late_reminder_enabled: false,
      },
      {
        user_id: userId,
        type: ReminderType.DEBT,
        channel: ReminderChannel.IN_APP,
        is_enabled: true,
        offset_minutes: null,
        repeat_minutes: 4320,
        billing_day: null,
        local_time: '09:00:00',
        late_reminder_enabled: true,
      },
    ];

    for (const def of defaults) {
      if (!existingTypes.has(def.type!)) {
        const created = await repo.save(repo.create(def));
        existing.push(created);
      }
    }

    return existing.sort((a, b) => a.type.localeCompare(b.type));
  }

  private async ensureTemplateDefault(
    userId: string,
    manager: EntityManager,
  ): Promise<TuitionTemplate> {
    const repo = manager.getRepository(TuitionTemplate);
    const current = await repo.findOne({
      where: { user_id: userId, is_current: true },
      order: { version_no: 'DESC' },
    });
    if (current) return current;

    return repo.save(
      repo.create({
        user_id: userId,
        version_no: 1,
        ...DEFAULT_TEMPLATE,
        is_current: true,
      }),
    );
  }

  async getBilling(userId: string, effectiveDate?: string) {
    const targetDate = effectiveDate || todayYmd();
    return this.dataSource.transaction(async (manager) => {
      await this.ensureBillingDefault(userId, manager);
      const reminders = await this.ensureReminderDefaults(userId, manager);
      const repo = manager.getRepository(BillingSetting);
      const setting =
        (await repo
          .createQueryBuilder('b')
          .where('b.user_id = :userId', { userId })
          .andWhere('b.valid_from <= :targetDate', { targetDate })
          .andWhere('(b.valid_to IS NULL OR b.valid_to > :targetDate)', {
            targetDate,
          })
          .orderBy('b.valid_from', 'DESC')
          .addOrderBy('b.created_at', 'DESC')
          .getOne()) || (await this.ensureBillingDefault(userId, manager));

      const billingReminder = reminders.find(
        (r) => r.type === ReminderType.BILLING,
      );

      return {
        setting,
        billing_reminder: billingReminder ?? null,
      };
    });
  }

  async getBillingHistory(userId: string, query: BaseQueryDto) {
    return this.dataSource.transaction(async (manager) => {
      await this.ensureBillingDefault(userId, manager);
      const [items, total] = await manager
        .getRepository(BillingSetting)
        .findAndCount({
          where: { user_id: userId },
          order: { valid_from: 'DESC', created_at: 'DESC' },
          skip: query.skip,
          take: query.page_size,
        });
      return PaginatedResponse.of(items, total, query.page, query.page_size);
    });
  }

  previewBilling(dto: BillingPreviewDto) {
    this.validateBillingRule(dto.due_rule, dto.due_value);
    const closeDate =
      dto.sample_close_date ||
      (() => {
        const [y, m] = dto.valid_from.split('-').map(Number);
        const last = new Date(Date.UTC(y, m, 0));
        return last.toISOString().slice(0, 10);
      })();
    const [y, m] = closeDate.split('-').map(Number);
    const periodStart = `${y}-${String(m).padStart(2, '0')}-01`;
    const { dueDate, warning } = computeDueDate(
      closeDate,
      dto.due_rule,
      dto.due_value,
    );
    return {
      period_mode: dto.period_mode,
      sample_period_start: periodStart,
      sample_close_date: closeDate,
      sample_due_date: dueDate,
      warning: warning ?? null,
    };
  }

  async createBillingVersion(userId: string, dto: CreateBillingVersionDto) {
    this.validateBillingRule(dto.due_rule, dto.due_value);
    return this.dataSource.transaction(async (manager) => {
      const repo = manager.getRepository(BillingSetting);
      const latest = await repo.findOne({
        where: { user_id: userId },
        order: { valid_from: 'DESC', created_at: 'DESC' },
        lock: { mode: 'pessimistic_write' },
      });

      if (!latest || latest.id !== dto.expected_setting_id) {
        throw new ConflictException(
          'Cấu hình học phí đã thay đổi. Vui lòng tải lại.',
        );
      }

      if (latest.valid_from === dto.valid_from) {
        latest.period_mode = dto.period_mode;
        latest.due_rule = dto.due_rule;
        latest.due_value = dto.due_value;
        return repo.save(latest);
      }

      if (dto.valid_from > latest.valid_from) {
        latest.valid_to = dto.valid_from;
        await repo.save(latest);
      }

      return repo.save(
        repo.create({
          user_id: userId,
          valid_from: dto.valid_from,
          valid_to: dto.valid_from < latest.valid_from ? latest.valid_from : null,
          timezone: DEFAULT_TIMEZONE,
          period_mode: dto.period_mode,
          due_rule: dto.due_rule,
          due_value: dto.due_value,
        }),
      );
    });
  }

  async getReminders(userId: string) {
    return this.dataSource.transaction(async (manager) => {
      return this.ensureReminderDefaults(userId, manager);
    });
  }

  async updateReminder(
    userId: string,
    type: ReminderType,
    dto: UpdateReminderDto,
  ) {
    if (
      type === ReminderType.BEFORE_LESSON &&
      dto.offset_minutes !== undefined &&
      dto.offset_minutes !== null &&
      dto.offset_minutes <= 0
    ) {
      throw new BadRequestException(
        'Thời gian nhắc trước buổi học phải lớn hơn 0 phút',
      );
    }
    if (
      type === ReminderType.DEBT &&
      dto.repeat_minutes !== undefined &&
      dto.repeat_minutes !== null &&
      dto.repeat_minutes <= 0
    ) {
      throw new BadRequestException('Khoảng nhắc lại công nợ phải lớn hơn 0');
    }

    return this.dataSource.transaction(async (manager) => {
      await this.ensureReminderDefaults(userId, manager);
      const repo = manager.getRepository(ReminderSetting);
      const existing = await repo.findOne({
        where: {
          user_id: userId,
          type,
          channel: dto.channel ?? ReminderChannel.IN_APP,
        },
        lock: { mode: 'pessimistic_write' },
      });

      if (!existing || existing.row_version !== dto.row_version) {
        throw new ConflictException(
          'Cấu hình nhắc nhở đã thay đổi. Vui lòng tải lại.',
        );
      }

      existing.is_enabled = dto.is_enabled;
      if (dto.offset_minutes !== undefined)
        existing.offset_minutes = dto.offset_minutes;
      if (dto.repeat_minutes !== undefined)
        existing.repeat_minutes = dto.repeat_minutes;
      if (dto.billing_day !== undefined) existing.billing_day = dto.billing_day;
      if (dto.local_time !== undefined) existing.local_time = dto.local_time;
      if (dto.late_reminder_enabled !== undefined)
        existing.late_reminder_enabled = dto.late_reminder_enabled;

      return repo.save(existing);
    });
  }

  async getTuitionTemplate(userId: string) {
    return this.dataSource.transaction(async (manager) => {
      return this.ensureTemplateDefault(userId, manager);
    });
  }

  computeDueDateForClose(
    closeYmd: string,
    dueRule: BillingDueRule,
    dueValue: number,
  ) {
    return computeDueDate(closeYmd, dueRule, dueValue);
  }

  previewTuitionTemplate(dto: TuitionTemplatePreviewDto) {
    return {
      title: dto.title,
      teacher_display_name: dto.teacher_display_name ?? null,
      payment_instructions: dto.payment_instructions ?? null,
      display_options: dto.display_options,
      sample_student: 'Nguyễn Minh An',
      sample_period: '2026-12',
      sample_total_vnd: '1600000',
    };
  }

  async createTuitionTemplateVersion(
    userId: string,
    dto: CreateTuitionTemplateVersionDto,
  ) {
    return this.dataSource.transaction(async (manager) => {
      const repo = manager.getRepository(TuitionTemplate);
      const current = await this.ensureTemplateDefault(userId, manager);
      if (current.version_no !== dto.expected_version_no) {
        throw new ConflictException(
          'Mẫu bảng học phí đã thay đổi. Vui lòng tải lại.',
        );
      }

      current.is_current = false;
      await repo.save(current);

      return repo.save(
        repo.create({
          user_id: userId,
          version_no: current.version_no + 1,
          title: dto.title,
          teacher_display_name: dto.teacher_display_name ?? null,
          payment_instructions: dto.payment_instructions ?? null,
          display_options: dto.display_options,
          is_current: true,
        }),
      );
    });
  }

  async resetTuitionTemplate(userId: string, dto: ResetTuitionTemplateDto) {
    return this.createTuitionTemplateVersion(userId, {
      ...DEFAULT_TEMPLATE,
      expected_version_no: dto.expected_version_no,
    });
  }
}
