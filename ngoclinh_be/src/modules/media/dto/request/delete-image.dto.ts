import { ApiProperty } from '@nestjs/swagger';
import { IsString, Matches, MaxLength } from 'class-validator';

export class DeleteImageDto {
  @ApiProperty({
    description: 'Key nhận được từ API upload, không phải URL ảnh',
    example:
      'ngoclinh/images/7ae9239b-a6fa-4a29-b4df-65598afac44a/061b5fde-54f1-4563-b701-33e786f278cd',
  })
  @IsString({ message: 'Key ảnh phải là chuỗi' })
  @MaxLength(200, { message: 'Key ảnh tối đa 200 ký tự' })
  @Matches(
    /^ngoclinh\/(images|videos)\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/,
    { message: 'Key media không hợp lệ' },
  )
  key: string;
}
