import type { LessonItem, PaginatedResponse } from '@/features/schedule/types/schedule.types';

export type TuitionStatementStatus = 'DRAFT' | 'FINALIZED';
export type TuitionSummaryStatus = 'NONE' | TuitionStatementStatus;
export type TuitionAdjustmentKind = 'ADD' | 'DISCOUNT';
export type TuitionAdjustmentStatus = 'ACTIVE' | 'VOID';

export interface BillingPeriodItem {
  id: string;
  user_id: string;
  billing_setting_id: string;
  period_start: string;
  period_end: string;
  label: string;
  created_at: string;
}

export interface TuitionSummaryItem {
  student_id: string;
  student_name: string;
  period_id: string;
  period_label: string;
  statement_id: string | null;
  status: TuitionSummaryStatus;
  due_date: string | null;
  closed_at: string | null;
  taught_count: number;
  absent_count: number;
  pending_count: number;
  lesson_total: number;
  adjustment_total: number;
  total_due: number;
  has_warning: boolean;
}

export interface TuitionStatementItem {
  id: string;
  student_id: string;
  period_id: string;
  status: TuitionStatementStatus;
  closed_at: string | null;
  due_date: string | null;
  row_version: number;
  created_at: string;
  updated_at: string;
  student_name?: string;
  period_label?: string;
  total_due?: number | null;
  version_no?: number | null;
}

export interface TuitionAdjustmentItem {
  id: string;
  statement_id: string;
  adjustment_key: string;
  version_no: number;
  kind: TuitionAdjustmentKind;
  amount: string;
  reason: string;
  status: TuitionAdjustmentStatus;
  created_by: string;
  created_at: string;
}

export interface TuitionStatementVersionItem {
  id: string;
  statement_id: string;
  version_no: number;
  template_id: string | null;
  student_name_snapshot: string;
  teacher_name_snapshot: string;
  presentation_snapshot: {
    title?: string;
    teacher_display_name?: string | null;
    payment_instructions?: string | null;
    display_options?: {
      show_previous_debt?: boolean;
      show_lesson_notes?: boolean;
      show_unit_price?: boolean;
    };
  };
  lesson_total: string;
  adjustment_total: string;
  total_due: string;
  reason: string | null;
  closed_by: string;
  created_at: string;
}

export interface TuitionSnapshotLineItem {
  id: string;
  statement_version_id: string;
  line_no: number;
  kind: 'LESSON' | 'ADJUSTMENT' | 'CORRECTION';
  lesson_id: string | null;
  adjustment_id: string | null;
  description: string;
  lesson_start_snapshot: string | null;
  lesson_end_snapshot: string | null;
  lesson_status_snapshot: string | null;
  applied_fee_snapshot: string | null;
  amount: string;
}

export interface TuitionLessonLine extends LessonItem {
  computed_charge: number;
}

export interface TuitionPeriodDetail {
  student: { id: string; full_name: string };
  period: BillingPeriodItem;
  statement: TuitionStatementItem | null;
  latest_version: TuitionStatementVersionItem | null;
  snapshot_items: TuitionSnapshotLineItem[];
  lessons: TuitionLessonLine[];
  adjustments: TuitionAdjustmentItem[];
  lesson_total: number;
  adjustment_total: number;
  total_due: number;
  pending_count: number;
  warnings: string[];
}

export interface TuitionPreviewResult {
  student_name: string;
  period: BillingPeriodItem;
  statement: TuitionStatementItem | null;
  template: {
    id: string;
    title: string;
    teacher_display_name: string | null;
    payment_instructions: string | null;
    display_options: {
      show_previous_debt?: boolean;
      show_lesson_notes?: boolean;
      show_unit_price?: boolean;
    };
  };
  lessons: TuitionLessonLine[];
  adjustments: TuitionAdjustmentItem[];
  lesson_total: number;
  adjustment_total: number;
  total_due: number;
  pending_count: number;
  warnings: string[];
  preview_token: string;
}

export interface FinalizeTuitionResult {
  statement_id: string;
  version_no: number;
  total_due: string;
  due_date: string;
  status: TuitionStatementStatus;
}

export type TuitionSummaryResponse = PaginatedResponse<TuitionSummaryItem>;
export type TuitionStatementsResponse = PaginatedResponse<TuitionStatementItem>;
