import {
  S3Client,
  CreateBucketCommand,
  PutBucketPolicyCommand,
} from '@aws-sdk/client-s3';
import { v2 as cloudinary } from 'cloudinary';
import { StorageService } from '@/infrastructures/storage/storage.service';

describe('Storage failure handling (no network)', () => {
  const previous = { ...process.env };
  beforeEach(() => {
    process.env.STORAGE_DRIVER = 's3';
    process.env.S3_BUCKET_PUBLIC = 'sample-public';
    process.env.S3_BUCKET_PRIVATE = 'sample-private';
  });
  afterEach(() => {
    jest.restoreAllMocks();
    process.env = { ...previous };
  });

  it('refuses missing Cloudinary credentials rather than pretending to upload', () => {
    process.env.STORAGE_DRIVER = 'cloudinary';
    delete process.env.CLOUDINARY_CLOUD_NAME;
    delete process.env.CLOUDINARY_API_KEY;
    delete process.env.CLOUDINARY_API_SECRET;
    expect(() => new StorageService()).toThrow(
      'Cloudinary chưa được cấu hình đầy đủ',
    );
  });

  it('does not attempt to create a bucket after a permission or connection error', async () => {
    const error = Object.assign(new Error('forbidden'), {
      $metadata: { httpStatusCode: 403 },
    });
    const send = jest
      .spyOn(S3Client.prototype, 'send')
      .mockRejectedValue(error as never);
    const service = new StorageService();
    await expect(service.onModuleInit()).rejects.toBe(error);
    expect(send).toHaveBeenCalledTimes(1);
  });

  it('creates missing buckets and applies the public policy explicitly', async () => {
    const missing = Object.assign(new Error('not found'), {
      $metadata: { httpStatusCode: 404 },
    });
    const send = jest
      .spyOn(S3Client.prototype, 'send')
      .mockRejectedValueOnce(missing as never)
      .mockResolvedValue({} as never);
    await new StorageService().onModuleInit();
    expect(send.mock.calls[1][0]).toBeInstanceOf(CreateBucketCommand);
    expect(send.mock.calls[2][0]).toBeInstanceOf(PutBucketPolicyCommand);
    expect(send).toHaveBeenCalledTimes(4);
  });

  it('propagates bucket creation failures', async () => {
    const missing = Object.assign(new Error('not found'), {
      name: 'NoSuchBucket',
    });
    const failure = new Error('create denied');
    jest
      .spyOn(S3Client.prototype, 'send')
      .mockRejectedValueOnce(missing as never)
      .mockRejectedValueOnce(failure as never);
    await expect(new StorageService().onModuleInit()).rejects.toBe(failure);
  });

  it('uses authenticated delivery for private Cloudinary operations', async () => {
    process.env.STORAGE_DRIVER = 'cloudinary';
    process.env.CLOUDINARY_CLOUD_NAME = 'unit-test';
    process.env.CLOUDINARY_API_KEY = 'unit-test-key';
    process.env.CLOUDINARY_API_SECRET = 'unit-test-secret';
    const destroy = jest
      .spyOn(cloudinary.uploader, 'destroy')
      .mockResolvedValue({ result: 'ok' });
    const service = new StorageService();
    await service.deleteFile('sample-private/document', true);
    expect(destroy).toHaveBeenCalledWith('sample-private/document', {
      type: 'authenticated',
    });
    const url = await service.getPresignedUrl('sample-private/document');
    expect(url).toContain('type=authenticated');
  });
});
