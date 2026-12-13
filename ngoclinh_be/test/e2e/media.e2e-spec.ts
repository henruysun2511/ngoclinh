import {
  CanActivate,
  ExecutionContext,
  INestApplication,
  UnauthorizedException,
  VersioningType,
} from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { MediaModule } from '@/modules/media/media.module';
import { StorageService } from '@/infrastructures/storage/storage.service';
import { RolesGuard } from '@/common/guards/roles.guard';
import { UserRole } from '@/common/enums/user-role.enum';
import { createValidationPipe } from '@/common/pipes/validation.pipe';
import { HttpExceptionFilter } from '@/common/filters/http-exception.filter';
import { MAX_IMAGE_SIZE } from '@/modules/media/constants/media.constant';

const owner = '7ae9239b-a6fa-4a29-b4df-65598afac44a';
const other = 'af53fb92-f43b-4c97-bfad-bd1a448cf966';
const key = `ngoclinh/images/${owner}/061b5fde-54f1-4563-b701-33e786f278cd`;
const png = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aN6cAAAAASUVORK5CYII=',
  'base64',
);
class SessionGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest();
    const token = req.headers.authorization;
    if (
      ![
        'Bearer tutor',
        'Bearer admin',
        'Bearer other',
        'Bearer invalid',
      ].includes(token)
    )
      throw new UnauthorizedException();
    req.user = {
      id: token === 'Bearer other' ? other : owner,
      role:
        token === 'Bearer admin'
          ? UserRole.ADMIN
          : token === 'Bearer invalid'
            ? 'unknown'
            : UserRole.TUTOR,
    };
    return true;
  }
}
describe('Media HTTP contract (mock Cloudinary, no database)', () => {
  let app: INestApplication;
  const storage = { uploadImage: jest.fn(), deleteImage: jest.fn() };
  beforeAll(async () => {
    const module = await Test.createTestingModule({
      imports: [MediaModule],
      providers: [
        { provide: APP_GUARD, useClass: SessionGuard },
        { provide: APP_GUARD, useClass: RolesGuard },
      ],
    })
      .overrideProvider(StorageService)
      .useValue(storage)
      .compile();
    app = module.createNestApplication();
    app.setGlobalPrefix('api');
    app.enableVersioning({ type: VersioningType.URI });
    app.useGlobalPipes(createValidationPipe());
    app.useGlobalFilters(new HttpExceptionFilter());
    await app.init();
  });
  beforeEach(() => {
    jest.resetAllMocks();
    storage.uploadImage.mockResolvedValue({
      key,
      url: 'https://res.cloudinary.com/test/image/upload/example.png',
      size: png.length,
      mimeType: 'image/png',
      originalName: 'photo.png',
    });
    storage.deleteImage.mockResolvedValue(undefined);
  });
  afterAll(async () => {
    await app.close();
  });
  const upload = (token = 'tutor') =>
    request(app.getHttpServer())
      .post('/api/v1/media/upload')
      .set('Authorization', `Bearer ${token}`);
  const remove = (token = 'tutor', imageKey = key) =>
    request(app.getHttpServer())
      .delete('/api/v1/media')
      .set('Authorization', `Bearer ${token}`)
      .query({ key: imageKey });

  it.each(['tutor', 'admin'])('uploads an image for %s', async (token) => {
    const res = await upload(token)
      .attach('file', png, { filename: 'photo.png', contentType: 'image/png' })
      .expect(201);
    expect(res.body.data).toMatchObject({
      key,
      mime_type: 'image/png',
      original_name: 'photo.png',
    });
    expect(res.body.statusCode).toBe(201);
    expect(storage.uploadImage).toHaveBeenCalledWith(
      expect.objectContaining({ mimetype: 'image/png', buffer: png }),
      owner,
    );
  });
  it('returns the standard JPEG MIME type when Cloudinary reports jpg', async () => {
    storage.uploadImage.mockResolvedValue({
      key,
      url: 'https://example.com/photo.jpg',
      size: 4,
      mimeType: 'image/jpg',
      originalName: 'photo.jpg',
    });
    const res = await upload()
      .attach('file', Buffer.from([0xff, 0xd8, 0xff, 0xe0]), {
        filename: 'photo.jpg',
        contentType: 'image/jpeg',
      })
      .expect(201);
    expect(res.body.data.mime_type).toBe('image/jpeg');
  });
  it('requires authentication', async () => {
    await request(app.getHttpServer()).post('/api/v1/media/upload').expect(401);
    await request(app.getHttpServer())
      .delete('/api/v1/media')
      .query({ key })
      .expect(401);
    expect(storage.uploadImage).not.toHaveBeenCalled();
  });
  it('rejects roles outside admin and tutor', async () => {
    await upload('invalid').attach('file', png, 'photo.png').expect(403);
    await remove('invalid').expect(403);
  });
  it('rejects missing images', async () => {
    await upload().expect(400);
    expect(storage.uploadImage).not.toHaveBeenCalled();
  });
  it('rejects fake image MIME headers', async () => {
    await upload()
      .attach('file', Buffer.from('<script>alert(1)</script>'), {
        filename: 'fake.png',
        contentType: 'image/png',
      })
      .expect(400);
    expect(storage.uploadImage).not.toHaveBeenCalled();
  });
  it('rejects SVG images', async () => {
    await upload()
      .attach('file', Buffer.from('<svg/>'), {
        filename: 'x.svg',
        contentType: 'image/svg+xml',
      })
      .expect(400);
    expect(storage.uploadImage).not.toHaveBeenCalled();
  });
  it('rejects oversized images before calling storage', async () => {
    await upload()
      .attach('file', Buffer.alloc(MAX_IMAGE_SIZE + 1), {
        filename: 'big.png',
        contentType: 'image/png',
      })
      .expect(413);
    expect(storage.uploadImage).not.toHaveBeenCalled();
  });
  it('does not accept a client controlled folder', async () => {
    await upload()
      .field('folder', '../other')
      .attach('file', png, 'photo.png')
      .expect(400);
    expect(storage.uploadImage).not.toHaveBeenCalled();
  });
  it('rejects multiple files', async () => {
    await upload()
      .attach('file', png, 'one.png')
      .attach('file', png, 'two.png')
      .expect(400);
    expect(storage.uploadImage).not.toHaveBeenCalled();
  });
  it.each(['tutor', 'admin'])(
    'deletes own images for %s with no response body',
    async (token) => {
      const res = await remove(token).expect(204);
      expect(res.text).toBe('');
      expect(storage.deleteImage).toHaveBeenCalledWith(key);
    },
  );
  it('denies deletion of another tutor image', async () => {
    await remove('other').expect(403);
    expect(storage.deleteImage).not.toHaveBeenCalled();
  });
  it.each([
    '',
    'https://example.com/image.png',
    key + '/nested',
    key + '/../secret',
    key + '.png',
  ])('rejects invalid image key %s', async (invalidKey) => {
    await remove('tutor', invalidKey).expect(400);
    expect(storage.deleteImage).not.toHaveBeenCalled();
  });
  it('rejects missing key', async () => {
    await request(app.getHttpServer())
      .delete('/api/v1/media')
      .set('Authorization', 'Bearer tutor')
      .expect(400);
  });
  it('maps upload failures without exposing provider secrets', async () => {
    storage.uploadImage.mockRejectedValue(
      new Error('secret Cloudinary credential'),
    );
    const res = await upload().attach('file', png, 'photo.png').expect(502);
    expect(res.body.code).toBe('MEDIA_STORAGE_FAILED');
    expect(JSON.stringify(res.body)).not.toContain('secret');
  });
  it('does not report success on delete failure', async () => {
    storage.deleteImage.mockRejectedValue(new Error('provider failed'));
    const res = await remove().expect(502);
    expect(res.body.code).toBe('MEDIA_STORAGE_FAILED');
  });
});
