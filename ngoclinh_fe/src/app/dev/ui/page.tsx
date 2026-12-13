import { notFound } from 'next/navigation';
import { StyleGuide } from '@/features/style-guide/components/style-guide';
export const metadata = { title: 'Bộ giao diện' };
export default function UiPage() {
  if (process.env.NODE_ENV !== 'development') notFound();
  return <StyleGuide />;
}
