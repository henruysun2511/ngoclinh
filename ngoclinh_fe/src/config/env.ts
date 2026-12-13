const apiUrl =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';
const parsed = new URL(apiUrl);
if (!['http:', 'https:'].includes(parsed.protocol))
  throw new Error('NEXT_PUBLIC_API_URL phải dùng HTTP hoặc HTTPS');
export const env = {
  API_URL: apiUrl.replace(/\/+$/, ''),
  APP_NAME: 'Ngọc Linh',
} as const;
