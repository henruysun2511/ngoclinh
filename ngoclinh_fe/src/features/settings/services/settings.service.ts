import { apiClient } from '@/lib/api-client';
import type { ApiResponse } from '@/types/api.types';
import type {
  BillingOverview,
  BillingSetting,
  CreateBillingVersionInput,
  CreateTuitionTemplateInput,
  ReminderSetting,
  ReminderType,
  TuitionTemplate,
  UpdateReminderInput,
} from '../types/settings.types';

const SETTINGS_BASE_URL = '/settings';

export const settingsService = {
  async getBilling(signal?: AbortSignal): Promise<BillingOverview> {
    const res = await apiClient.get<ApiResponse<BillingOverview>>(
      `${SETTINGS_BASE_URL}/billing`,
      { signal },
    );
    return res.data.data;
  },

  async createBillingVersion(
    input: CreateBillingVersionInput,
  ): Promise<BillingSetting> {
    const res = await apiClient.post<ApiResponse<BillingSetting>>(
      `${SETTINGS_BASE_URL}/billing/versions`,
      input,
    );
    return res.data.data;
  },

  async getReminders(signal?: AbortSignal): Promise<ReminderSetting[]> {
    const res = await apiClient.get<ApiResponse<ReminderSetting[]>>(
      `${SETTINGS_BASE_URL}/reminders`,
      { signal },
    );
    return res.data.data;
  },

  async updateReminder(
    type: ReminderType,
    input: UpdateReminderInput,
  ): Promise<ReminderSetting> {
    const res = await apiClient.put<ApiResponse<ReminderSetting>>(
      `${SETTINGS_BASE_URL}/reminders/${type}`,
      input,
    );
    return res.data.data;
  },

  async getTuitionTemplate(signal?: AbortSignal): Promise<TuitionTemplate> {
    const res = await apiClient.get<ApiResponse<TuitionTemplate>>(
      `${SETTINGS_BASE_URL}/tuition-template`,
      { signal },
    );
    return res.data.data;
  },

  async createTuitionTemplateVersion(
    input: CreateTuitionTemplateInput,
  ): Promise<TuitionTemplate> {
    const res = await apiClient.post<ApiResponse<TuitionTemplate>>(
      `${SETTINGS_BASE_URL}/tuition-template/versions`,
      input,
    );
    return res.data.data;
  },

  async resetTuitionTemplate(
    expected_version_no: number,
  ): Promise<TuitionTemplate> {
    const res = await apiClient.post<ApiResponse<TuitionTemplate>>(
      `${SETTINGS_BASE_URL}/tuition-template/reset`,
      { expected_version_no },
    );
    return res.data.data;
  },
};
