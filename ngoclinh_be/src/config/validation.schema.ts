import * as Joi from 'joi';

const schema = Joi.object({
  NODE_ENV: Joi.string()
    .valid('development', 'staging', 'production', 'test')
    .default('development'),
  PORT: Joi.number().default(4000),
  TZ: Joi.string().default('Asia/Ho_Chi_Minh'),
  FRONTEND_URL: Joi.string()
    .uri({ scheme: ['http', 'https'] })
    .default('http://localhost:3000'),

  DB_HOST: Joi.string().default('localhost'),
  DB_PORT: Joi.number().default(5432),
  DB_NAME: Joi.string().required(),
  DB_USER: Joi.string().required(),
  DB_PASS: Joi.string().required(),
  DB_SSL: Joi.boolean().default(false),
  DB_POOL_MAX: Joi.number().integer().min(1).max(20).default(5),
  DB_SSL_CA_PATH: Joi.string().allow('').default(''),

  JWT_SECRET: Joi.string()
    .min(32)
    .required()
    .when('NODE_ENV', {
      is: Joi.valid('production', 'staging'),
      then: Joi.invalid(
        'change-me-to-a-long-random-string-min-32-chars',
        'ngoclinh-production-secret-key-change-me-32chars',
      ),
    }),
  JWT_ACCESS_EXPIRES: Joi.string()
    .pattern(/^[1-9]\d{0,5}[smhd]$/)
    .default('15m'),
  JWT_REFRESH_EXPIRES: Joi.string()
    .pattern(/^[1-9]\d{0,5}[smhd]$/)
    .default('7d'),
  AUTH_RESET_EXPIRES: Joi.string()
    .pattern(/^[1-9]\d{0,5}[smhd]$/)
    .default('15m'),

  STORAGE_DRIVER: Joi.string().valid('cloudinary', 's3').default('s3'),

  CLOUDINARY_CLOUD_NAME: Joi.string().allow('').default(''),
  CLOUDINARY_API_KEY: Joi.string().allow('').default(''),
  CLOUDINARY_API_SECRET: Joi.string().allow('').default(''),

  S3_ENDPOINT: Joi.string().default('http://localhost:9000'),
  S3_REGION: Joi.string().default('us-east-1'),
  S3_ACCESS_KEY: Joi.string().default('admin_minio'),
  S3_SECRET_KEY: Joi.string().default('Password@2026!'),
  S3_BUCKET_PUBLIC: Joi.string().default('ngoclinh-public'),
  S3_BUCKET_PRIVATE: Joi.string().default('ngoclinh-private'),
  S3_FORCE_PATH_STYLE: Joi.boolean().default(true),
  S3_PUBLIC_URL: Joi.string().allow('').optional(),

  MAIL_HOST: Joi.string().default('smtp.gmail.com'),
  MAIL_PORT: Joi.number().default(587),
  MAIL_USER: Joi.when('NODE_ENV', {
    is: Joi.valid('production', 'staging'),
    then: Joi.string().required(),
    otherwise: Joi.string().allow('').default(''),
  }),
  MAIL_PASS: Joi.when('NODE_ENV', {
    is: Joi.valid('production', 'staging'),
    then: Joi.string().required(),
    otherwise: Joi.string().allow('').default(''),
  }),
  MAIL_FROM: Joi.string().default('no-reply@ngoclinh.vn'),

  CORS_ORIGINS: Joi.string().default('http://localhost:3000'),
  CORS_CREDENTIALS: Joi.boolean().default(true),
});

export function validateEnv() {
  const { error, value } = schema.validate(process.env, {
    allowUnknown: true,
    abortEarly: false,
  });
  if (error) {
    throw new Error(
      `Biến môi trường không hợp lệ:\n${error.details.map((d) => `  • ${d.message}`).join('\n')}`,
    );
  }
  for (const key of Object.keys(schema.describe().keys)) {
    if (value[key] !== undefined) process.env[key] = String(value[key]);
  }
}
