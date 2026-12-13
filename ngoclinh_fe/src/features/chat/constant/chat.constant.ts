export const ALLOWED_IMAGE_MIMES = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/gif',
]);

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

export const QUICK_REPLIES = {
  tutor: [
    'Mình cần hỗ trợ lịch dạy',
    'Mình có thắc mắc về học phí',
    'Mình muốn báo lỗi',
  ],
  admin: [
    'Admin đã nhận được tin nhắn rồi! 🐾',
    'Cô mô tả thêm giúp mình nhé.',
    'Cảm ơn cô, mình đã ghi nhận!',
  ],
};
