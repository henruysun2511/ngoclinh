'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  ArrowUpRight,
  LogOut,
  Menu,
  X,
  Palette,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import { useState, useSyncExternalStore } from 'react';
import { toast } from 'sonner';
import { Brand } from './brand';
import { navigation } from '@/config/navigation';
import { Button, buttonVariants } from '@/components/ui/button';
import { useProfile } from '@/features/users/queries/useProfileQuery';
import { useLogoutMutation } from '@/features/auth/queries/useAuthQuery';
import { useUnreadNotificationsCountQuery } from '@/features/notifications/queries/useNotificationsQuery';
import { useChatUnreadCountQuery } from '@/features/chat/queries/useChatQuery';
import { useChatSocket } from '@/features/chat/hooks/useChatSocket';
import { BroadcastOverlay } from '@/features/broadcasts/components/broadcast-overlay';
import { MiniBroadcastOverlay } from '@/features/broadcasts/components/mini-broadcast-overlay';
import { cn } from '@/lib/utils';
const SIDEBAR_STORAGE_KEY = 'ngoclinh_sidebar_collapsed';
const SIDEBAR_EVENT = 'ngoclinh:sidebar-toggle';

function subscribeSidebar(callback: () => void) {
  window.addEventListener('storage', callback);
  window.addEventListener(SIDEBAR_EVENT, callback);
  return () => {
    window.removeEventListener('storage', callback);
    window.removeEventListener(SIDEBAR_EVENT, callback);
  };
}

function getSidebarSnapshot() {
  try {
    return window.localStorage.getItem(SIDEBAR_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

export function AppShell({
  children,
  preview = false,
}: {
  children: React.ReactNode;
  preview?: boolean;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: user } = useProfile();
  const [menuOpen, setMenuOpen] = useState(false);
  const collapsed = useSyncExternalStore(
    subscribeSidebar,
    getSidebarSnapshot,
    () => false,
  );

  function toggleSidebar() {
    try {
      window.localStorage.setItem(SIDEBAR_STORAGE_KEY, collapsed ? '0' : '1');
      window.dispatchEvent(new Event(SIDEBAR_EVENT));
    } catch {
      // Ignore storage access errors
    }
  }
  const logoutMutation = useLogoutMutation();
  const loggingOut = logoutMutation.isPending;
  const unreadQuery = useUnreadNotificationsCountQuery(
    !preview && user?.role === 'tutor',
  );
  const unreadCount = unreadQuery.data?.count ?? 0;
  const chatUnreadQuery = useChatUnreadCountQuery(!preview && Boolean(user));
  const chatUnreadCount = chatUnreadQuery.data?.unread_count ?? 0;
  useChatSocket({
    currentUserId: user?.id,
    enabled: !preview && Boolean(user) && pathname !== '/chat',
  });
  const items = preview
    ? [{ href: '/dev/ui', label: 'Bộ giao diện', icon: Palette }]
    : navigation.filter(
        (item) => !item.roles || (user && item.roles.includes(user.role)),
      );
  async function logout() {
    try {
      await logoutMutation.mutateAsync();
      router.replace('/login');
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Không thể đăng xuất.',
      );
    }
  }
  return (
    <div
      className={cn(
        'min-h-dvh min-[901px]:grid min-[901px]:transition-[grid-template-columns] min-[901px]:duration-200',
        collapsed
          ? 'min-[901px]:grid-cols-[var(--sidebar-collapsed-width)_minmax(0,1fr)]'
          : 'min-[901px]:grid-cols-[var(--sidebar-width)_minmax(0,1fr)]',
      )}
    >
      <a
        href="#main-content"
        className="sr-only fixed top-3 left-3 z-50 border-2 bg-card p-3 focus:not-sr-only"
      >
        Đến nội dung chính
      </a>
      <aside
        aria-label="Thanh điều hướng"
        className={cn(
          'sticky top-0 z-30 flex flex-col border-b-2 bg-sidebar px-3.5 pt-[max(10px,env(safe-area-inset-top))] pb-2.5 min-[901px]:h-dvh min-[901px]:gap-4 min-[901px]:overflow-y-auto min-[901px]:border-r-2 min-[901px]:border-b-0 min-[901px]:py-5 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden',
          collapsed ? 'min-[901px]:px-2' : 'min-[901px]:px-3',
        )}
      >
        <div
          className={cn(
            'flex items-center justify-between gap-2',
            collapsed && 'min-[901px]:flex-col min-[901px]:items-center',
          )}
        >
          <Link
            href={preview ? '/dev/ui' : '/dashboard'}
            aria-label="Ngọc Linh - Trang chính"
          >
            <Brand compact={collapsed} />
          </Link>
          <div className="flex items-center gap-1">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="hidden size-8 border-2 border-transparent hover:border-border hover:bg-white/40 min-[901px]:inline-flex"
              aria-expanded={!collapsed}
              aria-label={collapsed ? 'Mở rộng sidebar' : 'Thu gọn sidebar'}
              title={collapsed ? 'Mở rộng sidebar' : 'Thu gọn sidebar'}
              onClick={toggleSidebar}
            >
              {collapsed ? (
                <PanelLeftOpen className="size-4" />
              ) : (
                <PanelLeftClose className="size-4" />
              )}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="min-[901px]:hidden"
              aria-expanded={menuOpen}
              aria-controls="main-navigation"
              aria-label={menuOpen ? 'Đóng menu' : 'Mở menu'}
              onClick={() => setMenuOpen(!menuOpen)}
            >
              {menuOpen ? <X /> : <Menu />}
            </Button>
          </div>
        </div>
        <nav
          id="main-navigation"
          aria-label="Điều hướng chính"
          className={cn(
            'mt-3 flex-col gap-[5px] min-[901px]:mt-0 min-[901px]:flex',
            menuOpen ? 'flex' : 'hidden',
          )}
        >
          {items.map((item, idx) => {
            const active =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            const Icon = item.icon;
            const currentGroup = 'group' in item ? item.group : undefined;
            const prevItem = idx > 0 ? items[idx - 1] : undefined;
            const prevGroup =
              prevItem && 'group' in prevItem ? prevItem.group : undefined;
            const showGroupLabel =
              Boolean(currentGroup) && (idx === 0 || prevGroup !== currentGroup);
            const itemLabel =
              user?.role === 'admin' && item.href === '/chat'
                ? 'Hỗ trợ gia sư'
                : item.label;
            return (
              <div key={item.href} className="contents">
                {showGroupLabel && !collapsed && (
                  <div className="hidden min-[901px]:block mt-2 mx-3 text-[10px] font-extrabold tracking-[0.14em] opacity-75">
                    {currentGroup}
                  </div>
                )}
                <Link
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  aria-current={active ? 'page' : undefined}
                  title={collapsed ? itemLabel : undefined}
                  className={cn(
                    'relative flex items-center gap-2.5 rounded-sm border-2 px-2.5 py-[9px] text-[13px] font-bold transition-colors',
                    collapsed && 'min-[901px]:justify-center min-[901px]:px-2',
                    active
                      ? 'border-border bg-primary shadow-paper-ink'
                      : 'border-transparent hover:border-border hover:bg-white/30',
                  )}
                >
                  <Icon className="size-5 shrink-0" aria-hidden />
                  <span
                    className={cn(
                      'truncate',
                      collapsed && 'min-[901px]:hidden',
                    )}
                  >
                    {itemLabel}
                  </span>
                  {item.href === '/notifications' && unreadCount > 0 && (
                    <span
                      className={cn(
                        'ml-auto inline-flex h-5 min-w-5 items-center justify-center rounded-full border-[1.5px] border-border bg-[#b9384d] px-1.5 text-[11px] font-extrabold text-white',
                        collapsed &&
                          'min-[901px]:absolute min-[901px]:top-0.5 min-[901px]:right-0.5 min-[901px]:ml-0 min-[901px]:h-4 min-[901px]:min-w-4 min-[901px]:px-1 min-[901px]:text-[10px]',
                      )}
                    >
                      {unreadCount}
                    </span>
                  )}
                  {item.href === '/chat' && chatUnreadCount > 0 && (
                    <span
                      className={cn(
                        'ml-auto inline-flex h-5 min-w-5 items-center justify-center rounded-full border-[1.5px] border-border bg-[#b9384d] px-1.5 text-[11px] font-extrabold text-white',
                        collapsed &&
                          'min-[901px]:absolute min-[901px]:top-0.5 min-[901px]:right-0.5 min-[901px]:ml-0 min-[901px]:h-4 min-[901px]:min-w-4 min-[901px]:px-1 min-[901px]:text-[10px]',
                      )}
                    >
                      {chatUnreadCount}
                    </span>
                  )}
                  {active &&
                    !(item.href === '/notifications' && unreadCount > 0) &&
                    !(item.href === '/chat' && chatUnreadCount > 0) && (
                      <ArrowUpRight
                        className={cn(
                          'ml-auto size-4 shrink-0',
                          collapsed && 'min-[901px]:hidden',
                        )}
                        aria-hidden
                      />
                    )}
                </Link>
              </div>
            );
          })}
        </nav>
        <div
          className={cn(
            'mt-5 min-[901px]:mt-auto min-[901px]:block',
            !menuOpen && 'hidden',
          )}
        >
          <div
            className={cn(
              'border-2 bg-card p-3 shadow-paper-ink',
              collapsed && 'min-[901px]:p-2',
            )}
          >
            <div
              className={cn(
                'flex items-center gap-[9px]',
                collapsed && 'min-[901px]:justify-center',
              )}
            >
              {!preview && (user?.avatar_url || user?.role === 'admin') ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={user?.avatar_url || '/images/admin-meo-avatar.svg'}
                  alt={user?.full_name || 'Ảnh đại diện'}
                  className="size-9 shrink-0 rounded-full border-2 object-cover"
                />
              ) : (
                <span
                  aria-hidden
                  className="grid size-9 shrink-0 place-items-center rounded-full border-2 bg-mint text-xs font-extrabold"
                >
                  {preview ? 'NL' : user?.full_name?.slice(0, 1).toUpperCase()}
                </span>
              )}
              <div className={cn('min-w-0', collapsed && 'min-[901px]:hidden')}>
                <p className="truncate text-sm font-extrabold">
                  {preview ? 'Góc sáng tạo' : user?.full_name}
                </p>
                <p className="text-xs text-muted-foreground">
                  {preview
                    ? 'Xem trước giao diện'
                    : user?.role === 'admin'
                      ? 'Quản trị viên'
                      : 'Gia sư'}
                </p>
              </div>
            </div>
            {preview ? (
              <Link
                href="/login"
                title={collapsed ? 'Đến trang đăng nhập' : undefined}
                className={cn(
                  buttonVariants({ variant: 'secondary', size: 'sm' }),
                  'mt-4 w-full',
                  collapsed && 'min-[901px]:mt-2 min-[901px]:px-0',
                )}
              >
                <span className={cn(collapsed && 'min-[901px]:hidden')}>
                  Đến trang đăng nhập
                </span>
                <ArrowUpRight />
              </Link>
            ) : (
              <Button
                variant="secondary"
                size="sm"
                title={collapsed ? 'Đăng xuất' : undefined}
                aria-label="Đăng xuất"
                className={cn(
                  'mt-4 w-full',
                  collapsed && 'min-[901px]:mt-2 min-[901px]:px-0',
                )}
                loading={loggingOut}
                onClick={() => void logout()}
              >
                <LogOut />
                <span className={cn(collapsed && 'min-[901px]:hidden')}>
                  Đăng xuất
                </span>
              </Button>
            )}
          </div>
        </div>
      </aside>
      <main
        id="main-content"
        className="mx-auto w-full min-w-0 max-w-[var(--content-width)] px-[14px] pt-5 pb-[max(40px,env(safe-area-inset-bottom))] min-[901px]:p-6 min-[1151px]:px-9 min-[1151px]:pt-7 min-[1151px]:pb-16"
      >
        {children}
      </main>
      <BroadcastOverlay enabled={!preview && user?.role === 'tutor'} />
      <MiniBroadcastOverlay enabled={!preview && user?.role === 'tutor'} />
    </div>
  );
}
