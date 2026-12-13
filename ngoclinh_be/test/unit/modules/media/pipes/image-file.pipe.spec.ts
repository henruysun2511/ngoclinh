import { ImageFilePipe } from '@/modules/media/pipes/image-file.pipe';
const pipe = new ImageFilePipe();
const file = (mimetype: string, bytes: Buffer) =>
  ({ mimetype, buffer: bytes, size: bytes.length }) as Express.Multer.File;
describe('Image file validation', () => {
  it.each([
    ['image/jpeg', Buffer.from([0xff, 0xd8, 0xff, 0xe0])],
    ['image/png', Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])],
    ['image/gif', Buffer.from('GIF89a')],
    ['image/gif', Buffer.from('GIF87a')],
    ['image/webp', Buffer.from('RIFF0000WEBP')],
  ])('allows matching %s signatures for Cloudinary decoding', (mime, bytes) => {
    const image = file(mime, bytes);
    expect(pipe.transform(image)).toBe(image);
  });
  it('rejects empty image bytes', () => {
    expect(() => pipe.transform(file('image/png', Buffer.alloc(0)))).toThrow();
  });
  it('rejects a mismatching declared MIME type', () => {
    expect(() =>
      pipe.transform(file('image/png', Buffer.from('GIF89a'))),
    ).toThrow();
  });
});
