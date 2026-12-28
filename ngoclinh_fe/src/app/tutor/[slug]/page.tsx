import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import {
  DEFAULT_TUTOR_LANDING,
  mergeTutorLandingConfig,
} from '@/constants/tutor-info.constant';
import { TutorLandingView } from '@/features/tutor-intro/components/tutor-landing-view';
import { fetchPublicTutorIntro } from '@/features/tutor-intro/services/tutor-intro.service';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const result = await fetchPublicTutorIntro(slug);
  if (result.status === 'not_found') {
    return {
      title: 'Không tìm thấy trang gia sư · Ngọc Linh',
      robots: { index: false, follow: false },
    };
  }

  const cfg = mergeTutorLandingConfig(
    result.status === 'ok'
      ? result.data.landing_config
      : DEFAULT_TUTOR_LANDING,
  );
  const title = `${cfg.brand.name} · ${cfg.footer.summary}`;
  const description = cfg.hero.description;

  return {
    title: { absolute: title },
    description,
    openGraph: {
      title,
      description,
      type: 'profile',
    },
  };
}

export default async function PublicTutorPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const result = await fetchPublicTutorIntro(slug);

  if (result.status === 'not_found') {
    notFound();
  }

  const rawConfig =
    result.status === 'ok'
      ? result.data.landing_config
      : DEFAULT_TUTOR_LANDING;

  return <TutorLandingView rawConfig={rawConfig} slug={slug} />;
}
