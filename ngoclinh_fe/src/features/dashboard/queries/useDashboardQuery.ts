'use client';

import { useQuery } from '@tanstack/react-query';
import { dashboardService } from '../services/dashboard.service';

export const dashboardKeys = {
  all: ['dashboard'] as const,
  teaching: (month: string) => [...dashboardKeys.all, 'teaching', month] as const,
  tasks: () => [...dashboardKeys.all, 'tasks'] as const,
  finance: (month: string) => [...dashboardKeys.all, 'finance', month] as const,
  admin: () => [...dashboardKeys.all, 'admin'] as const,
};

export function useDashboardTeachingQuery(month: string, enabled = true) {
  return useQuery({
    queryKey: dashboardKeys.teaching(month),
    queryFn: () => dashboardService.getTeaching(month),
    enabled,
  });
}

export function useDashboardTasksQuery(enabled = true) {
  return useQuery({
    queryKey: dashboardKeys.tasks(),
    queryFn: () => dashboardService.getTasks(),
    enabled,
  });
}

export function useDashboardFinanceQuery(month: string, enabled = true) {
  return useQuery({
    queryKey: dashboardKeys.finance(month),
    queryFn: () => dashboardService.getFinance(month),
    enabled,
  });
}

export function useDashboardAdminQuery(enabled = true) {
  return useQuery({
    queryKey: dashboardKeys.admin(),
    queryFn: () => dashboardService.getAdminOverview(),
    enabled,
  });
}
