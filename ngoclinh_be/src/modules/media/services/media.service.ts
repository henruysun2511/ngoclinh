import { Injectable, Logger } from '@nestjs/common';
import { StorageService } from '../../../infrastructures/storage/storage.service';
import { DeleteImageDto } from '../dto/request/delete-image.dto';
import { ImageDto } from '../dto/response/image.dto';
import {
  MediaForbiddenException,
  MediaStorageException,
} from '../exceptions/media.exception';

@Injectable()
export class MediaService {
  private readonly logger = new Logger(MediaService.name);
  constructor(private readonly storage: StorageService) {}

  async upload(userId: string, file: Express.Multer.File): Promise<ImageDto> {
    try {
      const image = await this.storage.uploadImage(file, userId);
      return {
        key: image.key,
        url: image.url,
        size: image.size,
        mime_type:
          image.mimeType === 'image/jpg' ? 'image/jpeg' : image.mimeType,
        original_name: image.originalName,
      };
    } catch {
      this.logger.error('Không thể tải ảnh lên Cloudinary');
      throw new MediaStorageException();
    }
  }

  async delete(userId: string, dto: DeleteImageDto): Promise<void> {
    if (
      !userId ||
      !dto.key.startsWith(`ngoclinh/images/${userId}/`) ||
      dto.key.slice(`ngoclinh/images/${userId}/`.length).includes('/')
    ) {
      throw new MediaForbiddenException();
    }
    try {
      await this.storage.deleteImage(dto.key);
    } catch {
      this.logger.error('Không thể xóa ảnh khỏi Cloudinary');
      throw new MediaStorageException();
    }
  }
}
