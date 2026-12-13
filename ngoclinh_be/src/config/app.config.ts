import { durationMs } from '../common/utils/datetime.util';
import { readFileSync } from 'fs';

/**
 * AppConfig — Singleton đọc biến môi trường sau khi validate.
 */
export const AppConfig = {
  get NODE_ENV() {
    return process.env.NODE_ENV || 'development';
  },
  get IS_DEV() {
    return (process.env.NODE_ENV || 'development') === 'development';
  },
  get PORT() {
    return parseInt(process.env.PORT || '4000', 10);
  },
  get TZ() {
    return process.env.TZ || 'Asia/Ho_Chi_Minh';
  },
  get FRONTEND_URL() {
    return process.env.FRONTEND_URL || 'http://localhost:3000';
  },

  // Database
  get DB_HOST() {
    return process.env.DB_HOST || 'localhost';
  },
  get DB_PORT() {
    return parseInt(process.env.DB_PORT || '5432', 10);
  },
  get DB_NAME() {
    return process.env.DB_NAME || 'ngoclinh';
  },
  get DB_USER() {
    return process.env.DB_USER || 'postgres';
  },
  get DB_PASS() {
    return process.env.DB_PASS || 'postgres';
  },
  get DB_SSL() {
    return process.env.DB_SSL === 'true';
  },
  get DB_POOL_MAX() {
    return parseInt(process.env.DB_POOL_MAX || '5', 10);
  },
  get DB_SSL_OPTIONS(): { rejectUnauthorized: true; ca?: string } | false {
    if (!this.DB_SSL) return false;
    const caPath = process.env.DB_SSL_CA_PATH;
    return {
      rejectUnauthorized: true,
      ...(caPath ? { ca: readFileSync(caPath, 'utf8') } : {}),
    };
  },

  // JWT
  get JWT_SECRET() {
    return process.env.JWT_SECRET!;
  },
  get JWT_ACCESS_EXPIRES() {
    return process.env.JWT_ACCESS_EXPIRES || '15m';
  },
  get JWT_REFRESH_EXPIRES() {
    return process.env.JWT_REFRESH_EXPIRES || '7d';
  },
  get AUTH_RESET_EXPIRES() {
    return process.env.AUTH_RESET_EXPIRES || '15m';
  },
  get JWT_ACCESS_EXPIRES_MS(): number {
    return durationMs(this.JWT_ACCESS_EXPIRES);
  },
  get JWT_REFRESH_EXPIRES_MS(): number {
    return durationMs(this.JWT_REFRESH_EXPIRES);
  },
  get AUTH_RESET_EXPIRES_MS(): number {
    return durationMs(this.AUTH_RESET_EXPIRES);
  },

  // Storage Driver: 's3' | 'cloudinary'
  get STORAGE_DRIVER() {
    return process.env.STORAGE_DRIVER || 's3';
  },

  // Cloudinary Storage
  get CLOUDINARY_CLOUD_NAME() {
    return process.env.CLOUDINARY_CLOUD_NAME || '';
  },
  get CLOUDINARY_API_KEY() {
    return process.env.CLOUDINARY_API_KEY || '';
  },
  get CLOUDINARY_API_SECRET() {
    return process.env.CLOUDINARY_API_SECRET || '';
  },

  // MinIO / S3 Object Storage
  get S3_ENDPOINT() {
    return process.env.S3_ENDPOINT || 'http://localhost:9000';
  },
  get S3_REGION() {
    return process.env.S3_REGION || 'us-east-1';
  },
  get S3_ACCESS_KEY() {
    return process.env.S3_ACCESS_KEY || 'admin_minio';
  },
  get S3_SECRET_KEY() {
    return process.env.S3_SECRET_KEY || 'Password@2026!';
  },
  get S3_BUCKET_PUBLIC() {
    return process.env.S3_BUCKET_PUBLIC || 'ngoclinh-public';
  },
  get S3_BUCKET_PRIVATE() {
    return process.env.S3_BUCKET_PRIVATE || 'ngoclinh-private';
  },
  get S3_FORCE_PATH_STYLE() {
    return process.env.S3_FORCE_PATH_STYLE !== 'false';
  },
  get S3_PUBLIC_URL() {
    return (
      process.env.S3_PUBLIC_URL ||
      `${process.env.S3_ENDPOINT || 'http://localhost:9000'}/${process.env.S3_BUCKET_PUBLIC || 'ngoclinh-public'}`
    );
  },

  // Mail
  get MAIL_HOST() {
    return process.env.MAIL_HOST || 'smtp.gmail.com';
  },
  get MAIL_PORT() {
    return parseInt(process.env.MAIL_PORT || '587', 10);
  },
  get MAIL_USER() {
    return process.env.MAIL_USER || '';
  },
  get MAIL_PASS() {
    return process.env.MAIL_PASS || '';
  },
  get MAIL_FROM() {
    return process.env.MAIL_FROM || 'no-reply@ngoclinh.vn';
  },

  // CORS
  get CORS_ORIGINS(): string[] {
    const raw = (process.env.CORS_ORIGINS || 'http://localhost:3000').trim();
    if (raw.startsWith('[')) {
      try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          return parsed
            .map((o) => String(o).trim().replace(/\/+$/, ''))
            .filter(Boolean);
        }
      } catch {
        // Fallback sang tách dấu phẩy nếu JSON không hợp lệ
      }
    }
    return raw
      .split(',')
      .map((o) => o.trim().replace(/\/+$/, ''))
      .filter(Boolean);
  },
  get CORS_CREDENTIALS() {
    return process.env.CORS_CREDENTIALS !== 'false';
  },
} as const;
