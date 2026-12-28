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

  async uploadVideo(
    userId: string,
    file: Express.Multer.File,
  ): Promise<ImageDto> {
    try {
      const video = await this.storage.uploadVideo(file, userId);
      return {
        key: video.key,
        url: video.url,
        size: video.size,
        mime_type: video.mimeType || file.mimetype,
        original_name: video.originalName,
      };
    } catch {
      this.logger.error('Không thể tải video lên Cloudinary');
      throw new MediaStorageException();
    }
  }

  async delete(userId: string, dto: DeleteImageDto): Promise<void> {
    const imagePrefix = `ngoclinh/images/${userId}/`;
    const videoPrefix = `ngoclinh/videos/${userId}/`;
    const isImage =
      dto.key.startsWith(imagePrefix) &&
      !dto.key.slice(imagePrefix.length).includes('/');
    const isVideo =
      dto.key.startsWith(videoPrefix) &&
      !dto.key.slice(videoPrefix.length).includes('/');

    if (!userId || (!isImage && !isVideo)) {
      throw new MediaForbiddenException();
    }
    try {
      if (isVideo) {
        await this.storage.deleteVideo(dto.key);
      } else {
        await this.storage.deleteImage(dto.key);
      }
    } catch {
      this.logger.error('Không thể xóa media khỏi Cloudinary');
      throw new MediaStorageException();
    }
  }
}
