import { apiClient } from '@/lib/api-client';
import type { ApiResponse, PaginationParams } from '@/types/api.types';
import type {
  CreateStudentFeeRateInput,
  CreateStudentInput,
  CreateStudentStatusInput,
  DuplicateCheckResult,
  MonthlySheetData,
  PaginatedHistory,
  SendMonthlySheetEmailInput,
  Student,
  StudentFeeRateRecord,
  StudentListResponse,
  StudentQueryParams,
  StudentStatusRecord,
  UpdateStudentInput,
  UpsertDailyNoteInput,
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

  async getMonthlySheet(
    id: string,
    year: number,
    month: number,
    signal?: AbortSignal,
  ): Promise<MonthlySheetData> {
    const res = await apiClient.get<ApiResponse<MonthlySheetData>>(
      `${STUDENTS_BASE_URL}/${id}/monthly-sheet`,
      { params: { year, month }, signal },
    );
    return res.data.data;
  },

  async upsertDailyNote(
    id: string,
    input: UpsertDailyNoteInput,
  ): Promise<{ note_date: string; note: string | null }> {
    const res = await apiClient.put<
      ApiResponse<{ note_date: string; note: string | null }>
    >(`${STUDENTS_BASE_URL}/${id}/daily-notes`, input);
    return res.data.data;
  },

  async exportMonthlySheetExcel(
    id: string,
    year: number,
    month: number,
  ): Promise<void> {
    const res = await apiClient.get(
      `${STUDENTS_BASE_URL}/${id}/monthly-sheet/export`,
      { params: { year, month }, responseType: 'blob' },
    );
    const blob = new Blob([res.data], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bang-theo-doi-thang-${String(month).padStart(2, '0')}-${year}.xlsx`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  },

  async sendMonthlySheetEmail(
    id: string,
    input: SendMonthlySheetEmailInput,
  ): Promise<{ sent: boolean; recipient_email: string; filename: string }> {
    const res = await apiClient.post<
      ApiResponse<{ sent: boolean; recipient_email: string; filename: string }>
    >(`${STUDENTS_BASE_URL}/${id}/monthly-sheet/send-email`, input);
    return res.data.data;
  },
};
