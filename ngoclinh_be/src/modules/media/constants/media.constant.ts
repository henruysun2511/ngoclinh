export const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
export const IMAGE_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
] as const;
export const MEDIA_ERRORS = {
  INVALID_IMAGE: 'MEDIA_INVALID_IMAGE',
  FORBIDDEN: 'MEDIA_FORBIDDEN',
  STORAGE_FAILED: 'MEDIA_STORAGE_FAILED',
} as const;
