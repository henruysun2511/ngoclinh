import { Injectable, PipeTransform } from '@nestjs/common';
import { IMAGE_MIME_TYPES, MAX_IMAGE_SIZE } from '../constants/media.constant';
import { InvalidImageException } from '../exceptions/media.exception';

@Injectable()
export class ImageFilePipe implements PipeTransform {
  transform(file?: Express.Multer.File): Express.Multer.File {
    if (!file) throw new InvalidImageException('Vui lòng chọn ảnh để tải lên');
    const bytes = file.buffer;
    if (
      !bytes?.length ||
      bytes.length > MAX_IMAGE_SIZE ||
      !IMAGE_MIME_TYPES.some((type) => type === file.mimetype)
    ) {
      throw new InvalidImageException();
    }
    // Kiểm tra chữ ký tệp trước khi gửi; Cloudinary tiếp tục giải mã ảnh thực tế.
    const signatureMatches =
      (file.mimetype === 'image/jpeg' &&
        bytes.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) ||
      (file.mimetype === 'image/png' &&
        bytes
          .subarray(0, 8)
          .equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) ||
      (file.mimetype === 'image/gif' &&
        ['GIF87a', 'GIF89a'].includes(bytes.toString('ascii', 0, 6))) ||
      (file.mimetype === 'image/webp' &&
        bytes.toString('ascii', 0, 4) === 'RIFF' &&
        bytes.toString('ascii', 8, 12) === 'WEBP');
    if (!signatureMatches) throw new InvalidImageException();
    return file;
  }
}
