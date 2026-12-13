import { apiClient } from '@/lib/api-client';
import type { ApiResponse, PaginationParams } from '@/types/api.types';
import type {
  CreateStudentFeeRateInput,
  CreateStudentInput,
  CreateStudentStatusInput,
  DuplicateCheckResult,
  PaginatedHistory,
  Student,
  StudentFeeRateRecord,
  StudentListResponse,
  StudentQueryParams,
  StudentStatusRecord,
  UpdateStudentInput,
} from '../types/student.types';

const STUDENTS_BASE_URL = '/students';

export const studentService = {
  async list(
    params: StudentQueryParams,
    signal?: AbortSignal,
  ): Promise<StudentListResponse> {
    const res = await apiClient.get<ApiResponse<StudentListResponse>>(
      STUDENTS_BASE_URL,
      { params, signal },
    );
    return res.data.data;
  },

  async getById(id: string, signal?: AbortSignal): Promise<Student> {
    const res = await apiClient.get<ApiResponse<Student>>(
      `${STUDENTS_BASE_URL}/${id}`,
      { signal },
    );
    return res.data.data;
  },

  async duplicateCheck(input: {
    full_name: string;
    student_phone?: string | null;
    guardian_phone?: string | null;
    student_email?: string | null;
    guardian_email?: string | null;
  }): Promise<DuplicateCheckResult> {
    const res = await apiClient.post<ApiResponse<DuplicateCheckResult>>(
      `${STUDENTS_BASE_URL}/duplicate-check`,
      input,
    );
    return res.data.data;
  },

  async create(input: CreateStudentInput): Promise<Student> {
    const res = await apiClient.post<ApiResponse<Student>>(
      STUDENTS_BASE_URL,
      input,
    );
    return res.data.data;
  },

  async update(id: string, input: UpdateStudentInput): Promise<Student> {
    const res = await apiClient.patch<ApiResponse<Student>>(
      `${STUDENTS_BASE_URL}/${id}`,
      input,
    );
    return res.data.data;
  },

  async getStatusHistory(
    id: string,
    params: PaginationParams,
    signal?: AbortSignal,
  ): Promise<PaginatedHistory<StudentStatusRecord>> {
    const res = await apiClient.get<
      ApiResponse<PaginatedHistory<StudentStatusRecord>>
    >(`${STUDENTS_BASE_URL}/${id}/status-history`, { params, signal });
    return res.data.data;
  },

  async addStatusHistory(
    id: string,
    input: CreateStudentStatusInput,
  ): Promise<{ record: StudentStatusRecord; row_version: number }> {
    const res = await apiClient.post<
      ApiResponse<{ record: StudentStatusRecord; row_version: number }>
    >(`${STUDENTS_BASE_URL}/${id}/status-history`, input);
    return res.data.data;
  },

  async getFeeRates(
    id: string,
    params: PaginationParams,
    signal?: AbortSignal,
  ): Promise<PaginatedHistory<StudentFeeRateRecord>> {
    const res = await apiClient.get<
      ApiResponse<PaginatedHistory<StudentFeeRateRecord>>
    >(`${STUDENTS_BASE_URL}/${id}/fee-rates`, { params, signal });
    return res.data.data;
  },

  async addFeeRate(
    id: string,
    input: CreateStudentFeeRateInput,
  ): Promise<{ rate: StudentFeeRateRecord; row_version: number }> {
    const res = await apiClient.post<
      ApiResponse<{ rate: StudentFeeRateRecord; row_version: number }>
    >(`${STUDENTS_BASE_URL}/${id}/fee-rates`, input);
    return res.data.data;
  },
};
