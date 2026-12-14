import { apiClient } from '@/lib/api-client';
import type { ApiResponse } from '@/types/api.types';
import type {
  AdminUser,
  AdminUserList,
  AdminUserQuery,
  CreateUserInput,
  UpdateUserCredentialsInput,
  UpdateUserRoleInput,
  UpdateUserStatusInput,
} from '../types/user.types';

const ADMIN_USERS_BASE_URL = '/admin/users';

export const adminUserService = {
  async list(
    params: AdminUserQuery,
    signal?: AbortSignal,
  ): Promise<AdminUserList> {
    const res = await apiClient.get<ApiResponse<AdminUserList>>(
      ADMIN_USERS_BASE_URL,
      { params, signal },
    );
    return res.data.data;
  },

  async create(input: CreateUserInput): Promise<AdminUser> {
    const res = await apiClient.post<ApiResponse<AdminUser>>(
      ADMIN_USERS_BASE_URL,
      input,
    );
    return res.data.data;
  },

  async changeRole(
    id: string,
    input: UpdateUserRoleInput,
  ): Promise<AdminUser> {
    const res = await apiClient.patch<ApiResponse<AdminUser>>(
      `${ADMIN_USERS_BASE_URL}/${id}/role`,
      input,
    );
    return res.data.data;
  },

  async changeStatus(
    id: string,
    input: UpdateUserStatusInput,
  ): Promise<AdminUser> {
    const res = await apiClient.patch<ApiResponse<AdminUser>>(
      `${ADMIN_USERS_BASE_URL}/${id}/status`,
      input,
    );
    return res.data.data;
  },

  async updateCredentials(
    id: string,
    input: UpdateUserCredentialsInput,
  ): Promise<AdminUser> {
    const res = await apiClient.patch<ApiResponse<AdminUser>>(
      `${ADMIN_USERS_BASE_URL}/${id}`,
      input,
    );
    return res.data.data;
  },
};
