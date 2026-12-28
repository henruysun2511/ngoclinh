import { Injectable, PipeTransform } from '@nestjs/common';
import { MAX_VIDEO_SIZE, VIDEO_MIME_TYPES } from '../constants/media.constant';
import { InvalidVideoException } from '../exceptions/media.exception';

@Injectable()
export class VideoFilePipe implements PipeTransform {
  transform(file?: Express.Multer.File): Express.Multer.File {
    if (!file) {
      throw new InvalidVideoException('Vui lòng chọn video để tải lên');
    }
    const bytes = file.buffer;
    if (
      !bytes?.length ||
      bytes.length > MAX_VIDEO_SIZE ||
      !VIDEO_MIME_TYPES.some((type) => type === file.mimetype)
    ) {
      throw new InvalidVideoException();
    }
    return file;
  }
}
