'use client';

import { PageHeader } from '@/components/common/page-header';
import { useProfile } from '@/features/users/queries/useProfileQuery';
import { ProfileWorkspace } from '@/features/users/components/profile-workspace';

export default function ProfilePage() {
  const { data: profile } = useProfile();
  if (!profile) return null;

  return (
    <>
      <PageHeader
        eyebrow="TÀI KHOẢN CÁ NHÂN"
        title="Hồ sơ của tôi"
        description="Hồ sơ của bạn. Sửa xong nhớ bấm lưu nhé."
      />
      <ProfileWorkspace
        key={`${profile.id}:${profile.row_version}`}
        profile={profile}
      />
    </>
  );
}
