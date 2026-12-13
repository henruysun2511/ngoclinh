'use client';

import { useMemo, useState } from 'react';
import { useDebounce } from '@/hooks/useDebounce';
import type { AdminUserQuery, UserRole } from '../types/user.types';

export type StatusFilter = 'all' | 'active' | 'locked';
export type RoleFilter = 'all' | UserRole;

export function useAdminUsersFilter(pageSize = 10) {
  const [searchInput, setSearchInputState] = useState('');
  const [roleFilter, setRoleFilterState] = useState<RoleFilter>('all');
  const [statusFilter, setStatusFilterState] = useState<StatusFilter>('all');
  const [page, setPage] = useState(1);

  const debouncedSearch = useDebounce(searchInput.trim(), 300);

  function setSearchInput(value: string) {
    setSearchInputState(value);
    setPage(1);
  }

  function setRoleFilter(role: RoleFilter) {
    setRoleFilterState(role);
    setPage(1);
  }

  function setStatusFilter(status: StatusFilter) {
    setStatusFilterState(status);
    setPage(1);
  }

  function resetFilters() {
    setSearchInputState('');
    setRoleFilterState('all');
    setStatusFilterState('all');
    setPage(1);
  }

  const queryParams = useMemo<AdminUserQuery>(
    () => ({
      page,
      page_size: pageSize,
      ...(debouncedSearch ? { q: debouncedSearch } : {}),
      ...(roleFilter !== 'all' ? { role: roleFilter } : {}),
      ...(statusFilter === 'active'
        ? { is_active: true }
        : statusFilter === 'locked'
          ? { is_active: false }
          : {}),
    }),
    [page, pageSize, debouncedSearch, roleFilter, statusFilter],
  );

  const hasActiveFilters =
    !!debouncedSearch || roleFilter !== 'all' || statusFilter !== 'all';

  return {
    searchInput,
    setSearchInput,
    roleFilter,
    setRoleFilter,
    statusFilter,
    setStatusFilter,
    page,
    setPage,
    queryParams,
    hasActiveFilters,
    resetFilters,
  };
}
