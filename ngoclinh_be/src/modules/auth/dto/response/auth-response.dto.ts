import { ApiProperty } from '@nestjs/swagger';
import { ProfileDto } from '../../../users/dto/response/profile.dto';

export class AuthResponseDto {
  @ApiProperty({
    example: 'eyJhbGciOiJIUzI1NiJ9...',
    description: 'Access token, gửi bằng Authorization: Bearer',
  })
  access_token: string;

  @ApiProperty({
    example: 900,
    description: 'Số giây còn hiệu lực của access token',
  })
  expires_in: number;

  @ApiProperty({ example: 'Bearer', description: 'Loại access token' })
  token_type: 'Bearer';

  @ApiProperty({
    example: '2026-12-20T08:00:00.000Z',
    description: 'Hạn tuyệt đối của phiên',
  })
  session_expires_at: Date;

  @ApiProperty({ type: ProfileDto, description: 'Hồ sơ cá nhân' })
  user: ProfileDto;
}

export class ForgotPasswordResponseDto {
  @ApiProperty({
    example: 'Nếu tài khoản hợp lệ, hướng dẫn khôi phục sẽ được gửi qua email',
    description: 'Thông báo chung cho mọi email hợp lệ',
  })
  message: string;
}
