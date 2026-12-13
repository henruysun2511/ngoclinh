'use client';

import { useMemo, useState } from 'react';
import { useDebounce } from '@/hooks/useDebounce';
import type { StudentQueryParams, StudentStatus } from '../types/student.types';

export type StudentStatusFilter = 'all' | StudentStatus;

export function useStudentsFilter(pageSize = 10) {
  const [searchInput, setSearchInputState] = useState('');
  const [statusFilter, setStatusFilterState] =
    useState<StudentStatusFilter>('all');
  const [page, setPage] = useState(1);

  const debouncedSearch = useDebounce(searchInput.trim(), 300);

  function setSearchInput(value: string) {
    setSearchInputState(value);
    setPage(1);
  }

  function setStatusFilter(status: StudentStatusFilter) {
    setStatusFilterState(status);
    setPage(1);
  }

  function resetFilters() {
    setSearchInputState('');
    setStatusFilterState('all');
    setPage(1);
  }

  const queryParams = useMemo<StudentQueryParams>(
    () => ({
      page,
      page_size: pageSize,
      ...(debouncedSearch ? { q: debouncedSearch } : {}),
      ...(statusFilter !== 'all' ? { status: statusFilter } : {}),
    }),
    [page, pageSize, debouncedSearch, statusFilter],
  );

  const hasActiveFilters = !!debouncedSearch || statusFilter !== 'all';

  return {
    searchInput,
    setSearchInput,
    statusFilter,
    setStatusFilter,
    page,
    setPage,
    queryParams,
    hasActiveFilters,
    resetFilters,
  };
}
