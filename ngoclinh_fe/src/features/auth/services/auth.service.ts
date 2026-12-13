import type { z } from 'zod';
import { http } from '@/lib/http';
import { apiClient } from '@/lib/api-client';
import { toApiError } from '@/lib/api-error';
import type { ApiResponse } from '@/types/api.types';
import type { AuthSession } from '../types/auth.types';
import type {
  LoginInput,
  changePasswordSchema,
  resetPasswordOtpSchema,
} from '../schemas/auth.schema';

const AUTH_BASE_URL = '/auth';

export const authService = {
  async login(input: LoginInput): Promise<AuthSession> {
    try {
      const { data } = await http.post<ApiResponse<AuthSession>>(
        `${AUTH_BASE_URL}/login`,
        input,
      );
      return data.data;
    } catch (error) {
      throw toApiError(error);
    }
  },

  async logout(): Promise<void> {
    await apiClient.post(`${AUTH_BASE_URL}/logout`);
  },

  async forgotPassword(login_email: string): Promise<void> {
    try {
      await http.post(`${AUTH_BASE_URL}/password/forgot`, { login_email });
    } catch (error) {
      throw toApiError(error);
    }
  },

  async resetPassword(
    input: z.infer<typeof resetPasswordOtpSchema>,
  ): Promise<void> {
    try {
      await http.post(`${AUTH_BASE_URL}/password/reset`, input);
    } catch (error) {
      throw toApiError(error);
    }
  },

  async changePassword(
    input: z.infer<typeof changePasswordSchema>,
  ): Promise<void> {
    await apiClient.post(`${AUTH_BASE_URL}/password/change`, input);
  },
};
