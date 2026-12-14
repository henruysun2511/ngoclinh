'use client';

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { toast } from 'sonner';
import { extractErrorMessage } from '@/lib/api-error';
import { adminUserService } from '../services/admin-user.service';
import type {
  AdminUserQuery,
  CreateUserInput,
  UpdateUserCredentialsInput,
  UpdateUserRoleInput,
  UpdateUserStatusInput,
} from '../types/user.types';

export const adminUsersKeys = {
  all: ['admin', 'users'] as const,
  lists: () => [...adminUsersKeys.all, 'list'] as const,
  list: (filters?: AdminUserQuery) =>
    [...adminUsersKeys.lists(), filters] as const,
};

export function useAdminUsersQuery(filters: AdminUserQuery) {
  return useQuery({
    queryKey: adminUsersKeys.list(filters),
    queryFn: ({ signal }) => adminUserService.list(filters, signal),
    placeholderData: keepPreviousData,
  });
}

export function useCreateAdminUserMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateUserInput) => adminUserService.create(input),
    onSuccess: (created) => {
      void queryClient.invalidateQueries({ queryKey: adminUsersKeys.lists() });
      toast.success('Cấp tài khoản thành công!', {
        description: `Tài khoản ${created.full_name} đã sẵn sàng.`,
      });
    },
    onError: (err) => {
      toast.error('Cấp tài khoản thất bại', {
        description: extractErrorMessage(
          err,
          'Không thể cấp tài khoản, vui lòng thử lại.',
        ),
      });
    },
  });
}

export function useChangeUserRoleMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateUserRoleInput }) =>
      adminUserService.changeRole(id, input),
    onSuccess: (updated) => {
      void queryClient.invalidateQueries({ queryKey: adminUsersKeys.lists() });
      toast.success('Cập nhật vai trò thành công!', {
        description: `Đã chuyển ${updated.full_name} sang vai trò ${updated.role === 'admin' ? 'Admin' : 'Gia sư'}.`,
      });
    },
    onError: (err) => {
      void queryClient.invalidateQueries({ queryKey: adminUsersKeys.lists() });
      toast.error('Cập nhật vai trò thất bại', {
        description: extractErrorMessage(err, 'Không thể cập nhật vai trò.'),
      });
    },
  });
}

export function useChangeUserStatusMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateUserStatusInput }) =>
      adminUserService.changeStatus(id, input),
    onSuccess: (updated) => {
      void queryClient.invalidateQueries({ queryKey: adminUsersKeys.lists() });
      toast.success(
        updated.is_active
          ? `Đã mở khóa tài khoản ${updated.full_name}.`
          : `Đã khóa tài khoản ${updated.full_name}.`,
      );
    },
    onError: (err) => {
      void queryClient.invalidateQueries({ queryKey: adminUsersKeys.lists() });
      toast.error('Thao tác thất bại', {
        description: extractErrorMessage(
          err,
          'Không thể cập nhật trạng thái tài khoản.',
        ),
      });
    },
  });
}

export function useUpdateUserCredentialsMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      input,
    }: {
      id: string;
      input: UpdateUserCredentialsInput;
    }) => adminUserService.updateCredentials(id, input),
    onSuccess: (updated) => {
      void queryClient.invalidateQueries({ queryKey: adminUsersKeys.lists() });
      toast.success(`Đã cập nhật email / username cho ${updated.full_name}.`);
    },
    onError: (err) => {
      void queryClient.invalidateQueries({ queryKey: adminUsersKeys.lists() });
      toast.error('Cập nhật thông tin đăng nhập thất bại', {
        description: extractErrorMessage(
          err,
          'Không thể cập nhật email hoặc tên đăng nhập.',
        ),
      });
    },
  });
}
