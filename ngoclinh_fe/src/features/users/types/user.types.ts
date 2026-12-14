export type UserRole = 'admin' | 'tutor';

export interface UserProfile {
  id: string;
  login_email: string;
  username?: string | null;
  full_name: string;
  role: UserRole;
  phone: string | null;
  contact_email: string | null;
  avatar_url?: string | null;
  avatar_key?: string | null;
  row_version: number;
  created_at: string;
  updated_at: string;
}

export interface UpdateProfileInput {
  full_name?: string;
  phone?: string | null;
  contact_email?: string | null;
  avatar_url?: string | null;
  avatar_key?: string | null;
  row_version: number;
}

export interface AdminUser extends UserProfile {
  is_active: boolean;
}

export interface AdminUserList {
  items: AdminUser[];
  page: number;
  page_size: number;
  total: number;
}

export interface AdminUserQuery {
  q?: string;
  role?: UserRole;
  is_active?: boolean;
  page?: number;
  page_size?: number;
  sort_by?: 'created_at' | 'login_email' | 'full_name';
  sort_order?: 'ASC' | 'DESC';
}

export interface CreateUserInput {
  login_email: string;
  username?: string;
  full_name: string;
  password: string;
  confirm_password: string;
  role: UserRole;
}

export interface UpdateUserRoleInput {
  role: UserRole;
  row_version: number;
}

export interface UpdateUserStatusInput {
  is_active: boolean;
  row_version: number;
}

export interface UpdateUserCredentialsInput {
  login_email?: string;
  username?: string | null;
  row_version: number;
}
