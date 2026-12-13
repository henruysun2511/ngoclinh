import type { Metadata, Viewport } from 'next';
import '@fontsource/be-vietnam-pro/vietnamese-400.css';
import '@fontsource/be-vietnam-pro/vietnamese-500.css';
import '@fontsource/be-vietnam-pro/vietnamese-700.css';
import '@fontsource/be-vietnam-pro/vietnamese-800.css';
import '@fontsource/be-vietnam-pro/latin-400.css';
import '@fontsource/be-vietnam-pro/latin-500.css';
import '@fontsource/be-vietnam-pro/latin-700.css';
import '@fontsource/be-vietnam-pro/latin-800.css';
import '@fontsource/patrick-hand/vietnamese-400.css';
import '@fontsource/patrick-hand/latin-400.css';
import './globals.css';
import { Providers } from './providers';
export const metadata: Metadata = {
  title: { default: 'Ngọc Linh · Sổ tay gia sư', template: '%s · Ngọc Linh' },
  description: 'Sổ tay quản lý học sinh, lịch dạy và học phí của gia sư.',
  robots: { index: false, follow: false },
  referrer: 'same-origin',
};
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#fffdfc',
  colorScheme: 'light',
};
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="vi">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
