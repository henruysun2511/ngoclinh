import type { LessonItem, LessonStatus } from '@/features/schedule/types/schedule.types';

export interface PendingConfirmationQueryParams {
  ended_before?: string;
  student_id?: string;
  page?: number;
  page_size?: number;
}

export interface ConfirmLessonPayload {
  status: 'TAUGHT' | 'ABSENT';
  reason?: string;
  notes?: string;
  row_version: number;
}

export interface PreviewStatusAdjustmentPayload {
  status: 'TAUGHT' | 'ABSENT' | 'CANCELLED';
  row_version: number;
}

export interface PreviewStatusAdjustmentResult {
  lesson_id: string;
  before_status: LessonStatus;
  after_status: LessonStatus;
  before_charge_amount: string;
  after_charge_amount: string;
}

export interface AdjustLessonStatusPayload extends PreviewStatusAdjustmentPayload {
  reason: string;
}

export interface UpdateLessonNotesPayload {
  subject?: string | null;
  lesson_content?: string | null;
  homework?: string | null;
  notes?: string | null;
  row_version: number;
}

export interface PreviewLessonFeePayload {
  applied_fee: number;
  row_version: number;
}

export interface PreviewLessonFeeResult {
  lesson_id: string;
  status: LessonStatus;
  before_applied_fee: string;
  after_applied_fee: string;
  before_charge_amount: string | null;
  after_charge_amount: string | null;
}

export interface UpdateLessonFeePayload extends PreviewLessonFeePayload {
  reason: string;
}

export type SessionLessonItem = LessonItem & {
  charge_amount?: string | null;
  confirmed_at?: string | null;
};
