import { Injectable } from '@nestjs/common';
import { User } from '../entities/user.entity';
import { ProfileDto } from '../dto/response/profile.dto';
import { UserAdminDto } from '../dto/response/user-admin.dto';

@Injectable()
export class UserMapper {
  toAdminResponse(user: User): UserAdminDto {
    return { ...this.toProfile(user), is_active: user.is_active };
  }

  toProfile(user: User): ProfileDto {
    return {
      id: user.id,
      role: user.role,
      login_email: user.login_email,
      username: user.username,
      full_name: user.full_name,
      phone: user.phone,
      contact_email: user.contact_email,
      avatar_url: user.avatar_url,
      avatar_key: user.avatar_key,
      row_version: user.row_version,
      created_at: user.created_at,
      updated_at: user.updated_at,
    };
  }
}
