import type { Metadata } from 'next';
import {
  DEFAULT_TUTOR_LANDING,
  mergeTutorLandingConfig,
} from '@/constants/tutor-info.constant';
import { TutorLandingView } from '@/features/tutor-intro/components/tutor-landing-view';
import { fetchDefaultPublicTutorIntro } from '@/features/tutor-intro/services/tutor-intro.service';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const remote = await fetchDefaultPublicTutorIntro();
  const cfg = mergeTutorLandingConfig(remote?.landing_config);
  const title = `${cfg.brand.name} · ${cfg.footer.summary}`;
  const description = cfg.hero.description;
  return {
    title: { absolute: title },
    description,
    robots: { index: true, follow: true },
  };
}

export default async function HomePage() {
  const remote = await fetchDefaultPublicTutorIntro();
  return <TutorLandingView rawConfig={remote?.landing_config ?? DEFAULT_TUTOR_LANDING} />;
}
