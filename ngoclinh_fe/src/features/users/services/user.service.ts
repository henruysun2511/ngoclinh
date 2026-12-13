import { apiClient } from '@/lib/api-client';
import type { ApiResponse } from '@/types/api.types';
import type { UpdateProfileInput, UserProfile } from '../types/user.types';
export const userService = {
  async me(signal?: AbortSignal) {
    return (
      await apiClient.get<ApiResponse<UserProfile>>('/users/me', { signal })
    ).data.data;
  },
  async updateMe(input: UpdateProfileInput) {
    return (await apiClient.patch<ApiResponse<UserProfile>>('/users/me', input))
      .data.data;
  },
};
