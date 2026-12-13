import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { ForbiddenException, Logger, VersioningType } from '@nestjs/common';
import { NestExpressApplication } from '@nestjs/platform-express';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import cookieParser from 'cookie-parser';
import { json } from 'express';
import { AppModule } from './app.module';
import { AppConfig } from './config/app.config';
import { validateEnv } from './config/validation.schema';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { TypeOrmExceptionFilter } from './common/filters/typeorm-exception.filter';
import { createValidationPipe } from './common/pipes/validation.pipe';
import { isAllowedOrigin } from './common/utils/origin.util';

async function bootstrap() {
  validateEnv();

  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  app.use(cookieParser());
  // Full board snapshots are bounded by 150 items; photos use multipart uploads.
  app.use('/api/v1/pinboard', json({ limit: '8mb' }));
  app.use(json());

  app.setGlobalPrefix('api');
  app.enableVersioning({ type: VersioningType.URI, defaultVersion: '1' });

  app.enableCors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);

      if (isAllowedOrigin(origin)) {
        return callback(null, true);
      }

      return callback(
        new ForbiddenException('Nguồn yêu cầu không được phép'),
        false,
      );
    },
    credentials: AppConfig.CORS_CREDENTIALS,
    methods: ['GET', 'HEAD', 'PUT', 'PATCH', 'POST', 'DELETE', 'OPTIONS'],
    allowedHeaders: [
      'Content-Type',
      'Accept',
      'Authorization',
      'X-Requested-With',
      'Accept-Language',
      'Idempotency-Key',
      'If-Match',
    ],
  });

  app.useGlobalPipes(createValidationPipe());

  app.useGlobalFilters(new HttpExceptionFilter(), new TypeOrmExceptionFilter());

  if (AppConfig.IS_DEV || AppConfig.NODE_ENV === 'staging') {
    const swaggerConfig = new DocumentBuilder()
      .setTitle('Ngọc Linh — API Quản Lý Gia Sư')
      .setDescription(
        'REST API — NestJS + TypeORM + PostgreSQL\n\n**Base URL**: /api/v1',
      )
      .setVersion('1.0')
      .addBearerAuth(
        { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
        'access-token',
      )
      .addCookieAuth(
        'ngoclinh_refresh',
        { type: 'apiKey', in: 'cookie' },
        'ngoclinh_refresh',
      )
      .build();

    const document = SwaggerModule.createDocument(app, swaggerConfig);
    SwaggerModule.setup('api/docs', app, document, {
      swaggerOptions: { persistAuthorization: true },
    });
  }

  const port = AppConfig.PORT;
  await app.listen(port);
  const logger = new Logger('Bootstrap');
  logger.log(`Ngọc Linh API: http://localhost:${port}/api/v1`);
  if (AppConfig.IS_DEV) {
    logger.log(`Swagger docs: http://localhost:${port}/api/docs`);
  }
}

bootstrap();
