import { ApiProperty } from '@nestjs/swagger';

export class ImageDto {
  @ApiProperty({ description: 'Public ID trên Cloudinary, dùng để xóa ảnh' })
  key: string;
  @ApiProperty({ description: 'URL HTTPS công khai của ảnh' })
  url: string;
  @ApiProperty({ description: 'Kích thước ảnh, đơn vị byte' })
  size: number;
  @ApiProperty({ example: 'image/png' })
  mime_type: string;
  @ApiProperty({ example: 'avatar.png' })
  original_name: string;
}
