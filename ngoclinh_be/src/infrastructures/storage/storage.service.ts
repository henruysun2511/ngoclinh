import {
  Injectable,
  Logger,
  OnModuleInit,
  ServiceUnavailableException,
} from '@nestjs/common';
import {
  v2 as cloudinary,
  UploadApiResponse,
  UploadApiOptions,
} from 'cloudinary';
import {
  S3Client,
  PutObjectCommand,
  DeleteObjectCommand,
  HeadBucketCommand,
  CreateBucketCommand,
  PutBucketPolicyCommand,
  GetObjectCommand,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { AppConfig } from '../../config/app.config';
import * as path from 'path';
import { randomUUID } from 'crypto';
import { Readable } from 'stream';

export interface UploadResult {
  key: string;
  url: string;
  size: number;
  mimeType: string;
  originalName: string;
}

@Injectable()
export class StorageService implements OnModuleInit {
  private readonly logger = new Logger(StorageService.name);
  private s3?: S3Client;

  constructor() {
    if (AppConfig.STORAGE_DRIVER === 'cloudinary') {
      this.ensureCloudinaryConfigured();
      cloudinary.config({
        cloud_name: AppConfig.CLOUDINARY_CLOUD_NAME,
        api_key: AppConfig.CLOUDINARY_API_KEY,
        api_secret: AppConfig.CLOUDINARY_API_SECRET,
        secure: true,
      });
      this.logger.log(
        `Lưu trữ sử dụng Cloudinary (Cloud: ${AppConfig.CLOUDINARY_CLOUD_NAME}).`,
      );
    }

    if (AppConfig.STORAGE_DRIVER === 's3') {
      this.s3 = new S3Client({
        endpoint: AppConfig.S3_ENDPOINT,
        region: AppConfig.S3_REGION,
        credentials: {
          accessKeyId: AppConfig.S3_ACCESS_KEY,
          secretAccessKey: AppConfig.S3_SECRET_KEY,
        },
        forcePathStyle: AppConfig.S3_FORCE_PATH_STYLE,
      });
      this.logger.log(`Lưu trữ sử dụng S3/MinIO (${AppConfig.S3_ENDPOINT}).`);
    }
  }

  async onModuleInit() {
    if (AppConfig.STORAGE_DRIVER === 's3' && this.s3) {
      await this.ensureBucketExists(AppConfig.S3_BUCKET_PUBLIC, true);
      await this.ensureBucketExists(AppConfig.S3_BUCKET_PRIVATE, false);
    }
  }

  async uploadImage(
    file: Express.Multer.File,
    userId: string,
  ): Promise<UploadResult> {
    this.ensureCloudinaryDriver();
    return this.uploadToCloudinary(
      file,
      `ngoclinh/images/${userId}`,
      'upload',
      {
        resource_type: 'image',
        allowed_formats: ['jpg', 'jpeg', 'png', 'webp', 'gif'],
        public_id: randomUUID(),
        overwrite: false,
      },
    );
  }

  async uploadChatAttachment(
    file: Express.Multer.File,
    userId: string,
  ): Promise<UploadResult> {
    this.ensureCloudinaryDriver();
    const res = await this.uploadToCloudinary(
      file,
      `ngoclinh/chat/${userId}`,
      'upload',
      {
        resource_type: 'image',
        allowed_formats: ['jpg', 'jpeg', 'png', 'webp', 'gif'],
        public_id: randomUUID(),
        overwrite: false,
      },
    );
    return {
      ...res,
      mimeType: file.mimetype || res.mimeType,
      originalName: file.originalname,
    };
  }

  async deleteImage(key: string): Promise<void> {
    this.ensureCloudinaryDriver();
    const result = await cloudinary.uploader.destroy(key, {
      resource_type: 'image',
      type: 'upload',
      invalidate: true,
    });
    if (!result || !['ok', 'not found'].includes(result.result)) {
      throw new Error('Cloudinary không xác nhận xóa ảnh');
    }
  }

  async uploadVideo(
    file: Express.Multer.File,
    userId: string,
  ): Promise<UploadResult> {
    this.ensureCloudinaryDriver();
    return this.uploadToCloudinary(
      file,
      `ngoclinh/videos/${userId}`,
      'upload',
      {
        resource_type: 'video',
        allowed_formats: ['mp4', 'webm', 'mov', 'm4v', 'ogg'],
        public_id: randomUUID(),
        overwrite: false,
      },
    );
  }

  async deleteVideo(key: string): Promise<void> {
    this.ensureCloudinaryDriver();
    const result = await cloudinary.uploader.destroy(key, {
      resource_type: 'video',
      type: 'upload',
      invalidate: true,
    });
    if (!result || !['ok', 'not found'].includes(result.result)) {
      throw new Error('Cloudinary không xác nhận xóa video');
    }
  }

  async uploadAudio(
    file: Express.Multer.File,
    userId: string,
  ): Promise<UploadResult> {
    this.ensureCloudinaryDriver();
    return this.uploadToCloudinary(file, `ngoclinh/audio/${userId}`, 'upload', {
      public_id: randomUUID(),
      overwrite: false,
      resource_type: 'video',
    });
  }

  async deleteAudio(key: string): Promise<void> {
    this.ensureCloudinaryDriver();
    const result = await cloudinary.uploader.destroy(key, {
      resource_type: 'video',
      type: 'upload',
      invalidate: true,
    });
    if (!result || !['ok', 'not found'].includes(result.result)) {
      await cloudinary.uploader
        .destroy(key, {
          resource_type: 'raw',
          type: 'upload',
          invalidate: true,
        })
        .catch(() => undefined);
    }
  }

  private ensureCloudinaryDriver(): void {
    if (AppConfig.STORAGE_DRIVER !== 'cloudinary') {
      throw new ServiceUnavailableException(
        'API ảnh yêu cầu STORAGE_DRIVER=cloudinary',
      );
    }
    this.ensureCloudinaryConfigured();
  }

  async uploadPublic(
    file: Express.Multer.File,
    folder = 'avatars',
  ): Promise<UploadResult> {
    if (AppConfig.STORAGE_DRIVER === 'cloudinary') {
      return this.uploadToCloudinary(file, `ngoclinh/${folder}`);
    }
    return this.uploadToS3(file, folder, false);
  }

  async uploadPrivate(
    file: Express.Multer.File,
    folder = 'exports',
  ): Promise<Omit<UploadResult, 'url'>> {
    const res =
      AppConfig.STORAGE_DRIVER === 'cloudinary'
        ? await this.uploadToCloudinary(
            file,
            `ngoclinh_private/${folder}`,
            'authenticated',
          )
        : await this.uploadToS3(file, folder, true);

    return {
      key: res.key,
      size: res.size,
      mimeType: res.mimeType,
      originalName: res.originalName,
    };
  }

  async getPresignedUrl(key: string, expiresIn = 3600): Promise<string> {
    if (AppConfig.STORAGE_DRIVER === 'cloudinary') {
      this.ensureCloudinaryConfigured();
      return cloudinary.utils.private_download_url(key, 'pdf', {
        type: 'authenticated',
        expires_at: Math.floor(Date.now() / 1000) + expiresIn,
      });
    }

    if (!this.s3) throw new Error('S3 Client chưa khởi tạo');
    const command = new GetObjectCommand({
      Bucket: AppConfig.S3_BUCKET_PRIVATE,
      Key: key,
    });
    return getSignedUrl(this.s3, command, { expiresIn });
  }

  async deleteFile(key: string, isPrivate = false): Promise<void> {
    if (AppConfig.STORAGE_DRIVER === 'cloudinary') {
      this.ensureCloudinaryConfigured();
      await cloudinary.uploader.destroy(key, {
        type: isPrivate ? 'authenticated' : 'upload',
      });
      return;
    }

    if (!this.s3)
      throw new ServiceUnavailableException('S3 Client chưa khởi tạo');
    const bucket = isPrivate
      ? AppConfig.S3_BUCKET_PRIVATE
      : AppConfig.S3_BUCKET_PUBLIC;
    await this.s3.send(
      new DeleteObjectCommand({
        Bucket: bucket,
        Key: key,
      }),
    );
  }

  private async uploadToCloudinary(
    file: Express.Multer.File,
    folder: string,
    type: 'upload' | 'authenticated' = 'upload',
    options: UploadApiOptions = {},
  ): Promise<UploadResult> {
    this.ensureCloudinaryConfigured();

    return new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder,
          type,
          resource_type: 'auto',
          ...options,
        },
        (error, result?: UploadApiResponse) => {
          if (error || !result) {
            this.logger.error(`Cloudinary Upload Error: ${error?.message}`);
            return reject(error || new Error('Upload lên Cloudinary thất bại'));
          }

          resolve({
            key: result.public_id,
            url: result.secure_url,
            size: result.bytes || file.size,
            mimeType: result.format
              ? `${result.resource_type}/${result.format}`
              : file.mimetype,
            originalName: file.originalname,
          });
        },
      );

      uploadStream.on('error', reject);
      Readable.from(file.buffer).pipe(uploadStream);
    });
  }

  private async uploadToS3(
    file: Express.Multer.File,
    folder: string,
    isPrivate: boolean,
  ): Promise<UploadResult> {
    if (!this.s3) throw new Error('S3 Client chưa khởi tạo');

    const ext = path.extname(file.originalname).toLowerCase();
    const key = `${folder}/${randomUUID()}${ext}`;
    const bucket = isPrivate
      ? AppConfig.S3_BUCKET_PRIVATE
      : AppConfig.S3_BUCKET_PUBLIC;

    await this.s3.send(
      new PutObjectCommand({
        Bucket: bucket,
        Key: key,
        Body: file.buffer,
        ContentType: file.mimetype,
      }),
    );

    const url = `${AppConfig.S3_PUBLIC_URL}/${key}`;

    return {
      key,
      url,
      size: file.size,
      mimeType: file.mimetype,
      originalName: file.originalname,
    };
  }

  private ensureCloudinaryConfigured(): void {
    if (
      !AppConfig.CLOUDINARY_CLOUD_NAME ||
      !AppConfig.CLOUDINARY_API_KEY ||
      !AppConfig.CLOUDINARY_API_SECRET
    ) {
      throw new ServiceUnavailableException(
        'Cloudinary chưa được cấu hình đầy đủ',
      );
    }
  }

  private async ensureBucketExists(
    bucket: string,
    isPublic: boolean,
  ): Promise<void> {
    if (!this.s3)
      throw new ServiceUnavailableException('S3 Client chưa khởi tạo');
    try {
      await this.s3.send(new HeadBucketCommand({ Bucket: bucket }));
    } catch (error) {
      const failure = error as {
        name?: string;
        $metadata?: { httpStatusCode?: number };
      };
      const notFound =
        failure?.$metadata?.httpStatusCode === 404 ||
        failure?.name === 'NoSuchBucket' ||
        failure?.name === 'NotFound';
      if (!notFound) throw error;
      await this.s3.send(new CreateBucketCommand({ Bucket: bucket }));
    }

    if (isPublic) {
      await this.s3.send(
        new PutBucketPolicyCommand({
          Bucket: bucket,
          Policy: JSON.stringify({
            Version: '2012-10-17',
            Statement: [
              {
                Sid: 'PublicReadGetObject',
                Effect: 'Allow',
                Principal: '*',
                Action: ['s3:GetObject'],
                Resource: [`arn:aws:s3:::${bucket}/*`],
              },
            ],
          }),
        }),
      );
    }
    this.logger.log(`Bucket '${bucket}' đã sẵn sàng.`);
  }
}
