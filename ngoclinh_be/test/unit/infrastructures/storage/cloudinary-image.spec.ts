import {
  v2 as cloudinary,
  UploadApiOptions,
  UploadApiResponse,
  UploadResponseCallback,
  UploadStream,
} from 'cloudinary';
import { Writable } from 'stream';
import { StorageService } from '@/infrastructures/storage/storage.service';

const owner = '7ae9239b-a6fa-4a29-b4df-65598afac44a';
const key = `ngoclinh/images/${owner}/061b5fde-54f1-4563-b701-33e786f278cd`;
describe('Cloudinary image adapter (no network)', () => {
  const previous = { ...process.env };
  beforeEach(() => {
    process.env.STORAGE_DRIVER = 'cloudinary';
    process.env.CLOUDINARY_CLOUD_NAME = 'test';
    process.env.CLOUDINARY_API_KEY = 'test';
    process.env.CLOUDINARY_API_SECRET = 'test';
  });
  afterEach(() => {
    jest.restoreAllMocks();
    process.env = { ...previous };
  });
  it('streams images into the owner folder with unique IDs and no overwrite', async () => {
    const upload = jest
      .spyOn(cloudinary.uploader, 'upload_stream')
      .mockImplementation(
        (
          options?: UploadApiOptions | UploadResponseCallback,
          callback?: UploadResponseCallback,
        ) => {
          const stream = new Writable({
            write(_chunk, _encoding, done) {
              done();
            },
          });
          stream.on('finish', () => {
            const opts = options as UploadApiOptions;
            callback?.(undefined, {
              public_id: `${opts.folder}/${opts.public_id}`,
              secure_url: 'https://example.com/photo.png',
              bytes: 8,
              resource_type: 'image',
              format: 'png',
            } as UploadApiResponse);
          });
          return stream as UploadStream;
        },
      );
    const service = new StorageService();
    const file = {
      buffer: Buffer.from('test'),
      size: 4,
      mimetype: 'image/png',
      originalname: 'photo.png',
    } as Express.Multer.File;
    const result = await service.uploadImage(file, owner);
    const second = await service.uploadImage(file, owner);
    expect(upload).toHaveBeenCalledWith(
      expect.objectContaining({
        folder: `ngoclinh/images/${owner}`,
        resource_type: 'image',
        overwrite: false,
        type: 'upload',
        allowed_formats: ['jpg', 'jpeg', 'png', 'webp', 'gif'],
      }),
      expect.any(Function),
    );
    expect(result.key).toMatch(
      new RegExp(`^ngoclinh/images/${owner}/[0-9a-f-]{36}$`),
    );
    expect(second.key).not.toBe(result.key);
    expect(result).toMatchObject({ size: 8, mimeType: 'image/png' });
  });
  it('rejects upload stream errors', async () => {
    jest.spyOn(cloudinary.uploader, 'upload_stream').mockImplementation(
      () =>
        new Writable({
          write(_chunk, _encoding, done) {
            done(new Error('stream failed'));
          },
        }) as UploadStream,
    );
    await expect(
      new StorageService().uploadImage(
        { buffer: Buffer.from('test') } as Express.Multer.File,
        owner,
      ),
    ).rejects.toThrow('stream failed');
  });
  it.each(['ok', 'not found'])(
    'accepts deletion result %s and invalidates cached images',
    async (result) => {
      const destroy = jest
        .spyOn(cloudinary.uploader, 'destroy')
        .mockResolvedValue({ result });
      await expect(
        new StorageService().deleteImage(key),
      ).resolves.toBeUndefined();
      expect(destroy).toHaveBeenCalledWith(key, {
        resource_type: 'image',
        type: 'upload',
        invalidate: true,
      });
    },
  );
  it('rejects unexpected provider responses', async () => {
    jest
      .spyOn(cloudinary.uploader, 'destroy')
      .mockResolvedValue({ result: 'error' });
    await expect(new StorageService().deleteImage(key)).rejects.toThrow();
  });
  it('does not fall back to S3 for Cloudinary image endpoints', async () => {
    process.env.STORAGE_DRIVER = 's3';
    const destroy = jest.spyOn(cloudinary.uploader, 'destroy');
    await expect(new StorageService().deleteImage(key)).rejects.toThrow(
      'STORAGE_DRIVER=cloudinary',
    );
    expect(destroy).not.toHaveBeenCalled();
  });
});
