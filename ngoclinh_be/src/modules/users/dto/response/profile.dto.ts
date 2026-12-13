import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { UserRole } from '../../../../common/enums/user-role.enum';

export class ProfileDto {
  @ApiProperty({
    enum: UserRole,
    example: UserRole.TUTOR,
    description: 'Vai trò hiện tại của tài khoản',
  })
  role: UserRole;

  @ApiProperty({
    example: '53cc2081-1092-460e-934a-0f019ec9ee26',
    description: 'Định danh giáo viên',
  })
  id: string;

  @ApiProperty({
    example: 'teacher@example.com',
    description: 'Email đăng nhập',
  })
  login_email: string;

  @ApiPropertyOptional({
    example: 'nlinh1210',
    nullable: true,
    description: 'Tên đăng nhập',
  })
  username: string | null;

  @ApiProperty({ example: 'Ngọc Linh', description: 'Họ và tên' })
  full_name: string;

  @ApiPropertyOptional({
    example: '+84901234567',
    nullable: true,
    description: 'Số điện thoại liên hệ',
  })
  phone: string | null;

  @ApiPropertyOptional({
    example: 'contact@example.com',
    nullable: true,
    description: 'Email liên hệ',
  })
  contact_email: string | null;

  @ApiPropertyOptional({
    example: 'https://cdn.example.com/avatar.jpg',
    nullable: true,
    description: 'Đường dẫn ảnh đại diện',
  })
  avatar_url: string | null;

  @ApiPropertyOptional({
    example: 'avatars/user-1.jpg',
    nullable: true,
    description: 'Khóa lưu trữ ảnh đại diện',
  })
  avatar_key: string | null;

  @ApiProperty({
    example: 1,
    description: 'Phiên bản hồ sơ để kiểm soát cập nhật đồng thời',
  })
  row_version: number;

  @ApiProperty({
    example: '2026-12-13T08:00:00.000Z',
    description: 'Thời điểm tạo',
  })
  created_at: Date;

  @ApiProperty({
    example: '2026-12-13T08:00:00.000Z',
    description: 'Thời điểm cập nhật',
  })
  updated_at: Date;
}
