export function getAvatarSrc(
  avatarUrl: string | null | undefined,
  role?: 'admin' | 'tutor',
) {
  if (avatarUrl) return avatarUrl;
  if (role === 'admin') return '/images/admin-meo-avatar.svg';
  return null;
}

export function getInitials(name: string) {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(-2)
      .map((p) => p[0] ?? '')
      .join('')
      .toUpperCase() || '?'
  );
}

export function isImageMime(mime?: string | null) {
  return Boolean(mime && mime.startsWith('image/'));
}
