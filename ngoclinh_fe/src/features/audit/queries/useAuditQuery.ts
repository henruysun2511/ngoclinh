'use client';

import { useQuery } from '@tanstack/react-query';
import { auditService } from '../services/audit.service';
import type { AuditQueryParams } from '../types/audit.types';

export const auditKeys = {
  all: ['admin-audit-logs'] as const,
  list: (params: AuditQueryParams) => [...auditKeys.all, 'list', params] as const,
  actors: () => [...auditKeys.all, 'actors'] as const,
  detail: (id: string) => [...auditKeys.all, 'detail', id] as const,
};

export function useAuditLogsQuery(params: AuditQueryParams, enabled = true) {
  return useQuery({
    queryKey: auditKeys.list(params),
    queryFn: ({ signal }) => auditService.listLogs(params, signal),
    enabled,
  });
}

export function useAuditActorsQuery(enabled = true) {
  return useQuery({
    queryKey: auditKeys.actors(),
    queryFn: ({ signal }) => auditService.listActors(signal),
    enabled,
  });
}

export function useAuditLogDetailQuery(id: string | null) {
  return useQuery({
    queryKey: auditKeys.detail(id ?? ''),
    queryFn: ({ signal }) => auditService.getDetail(id!, signal),
    enabled: Boolean(id),
  });
}
