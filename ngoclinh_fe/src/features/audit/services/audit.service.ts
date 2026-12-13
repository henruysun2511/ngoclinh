import { apiClient } from '@/lib/api-client';
import type {
  AuditActorOption,
  AuditListResponse,
  AuditLogItem,
  AuditQueryParams,
} from '../types/audit.types';

interface ApiEnvelope<T> {
  data: T;
  message?: string;
}

export const auditService = {
  async listLogs(
    params: AuditQueryParams,
    signal?: AbortSignal,
  ): Promise<AuditListResponse> {
    const res = await apiClient.get<ApiEnvelope<AuditListResponse>>(
      '/admin/audit-logs',
      { params, signal },
    );
    return res.data.data;
  },

  async listActors(signal?: AbortSignal): Promise<AuditActorOption[]> {
    const res = await apiClient.get<ApiEnvelope<AuditActorOption[]>>(
      '/admin/audit-logs/actors',
      { signal },
    );
    return res.data.data;
  },

  async getDetail(id: string, signal?: AbortSignal): Promise<AuditLogItem> {
    const res = await apiClient.get<ApiEnvelope<AuditLogItem>>(
      `/admin/audit-logs/${id}`,
      { signal },
    );
    return res.data.data;
  },
};
