"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { LayoutDashboard, Menu, X } from "lucide-react";
import { Brand } from "@/components/layout/brand";
import { initializeSession } from "@/features/auth/services/session";
import { useAuthStore } from "@/features/auth/store/useAuthStore";
import { useProfile } from "@/features/users/queries/useProfileQuery";

const links = [
  ["features", "Tính năng"],
  ["schedule", "Giảng dạy"],
  ["tuition", "Tài chính"],
  ["pinboard", "Góc ghi chú"],
  ["coming-soon", "Coming soon"],
  ["future-ai", "Mèo Gầy AI"],
] as const;

function AccountAvatar({ name, url }: { name: string; url?: string | null }) {
  const [failed, setFailed] = useState(false);
  const initials =
    name
      .trim()
      .split(/\s+/)
      .slice(-2)
      .map((part) => part[0])
      .join("")
      .toUpperCase() || "GS";

  return (
    <Link
      href="/profile"
      prefetch={false}
      className="landing-account-avatar"
      aria-label={`Hồ sơ của ${name}`}
      title={name}
    >
      {url && !failed ? (
        // Account photos come from the same storage URLs used by AppShell.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={url}
          alt={`Ảnh đại diện của ${name}`}
          width={38}
          height={38}
          onError={() => setFailed(true)}
        />
      ) : (
        <span aria-hidden="true">{initials}</span>
      )}
    </Link>
  );
}

export function LandingHeader() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("");
  const [progress, setProgress] = useState(0);
  const status = useAuthStore((state) => state.status);
  const { data: user } = useProfile();
  const authenticated = status === "authenticated";
  const avatarUrl =
    user?.avatar_url ||
    (user?.role === "admin" ? "/images/admin-meo-avatar.svg" : null);

  useEffect(() => {
    // Restore an HttpOnly-cookie session on a direct visit or reload, without
    // blocking the public page. Refresh requests use the shared session promise.
    const current = useAuthStore.getState().status;
    if (current !== "authenticated" && current !== "guest") {
      void initializeSession();
    }
  }, []);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0);
      setActive(
        links.findLast(([id]) => {
          const section = document.getElementById(id);
          return section && section.getBoundingClientRect().top < 150;
        })?.[0] || "",
      );
    };
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        if (document.activeElement?.closest("#nav-links")) {
          document.getElementById("menu-toggle")?.focus();
        }
      }
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    window.addEventListener("keydown", onKey);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <header className="nav">
      <div className="wrap nav-inner">
        <a
          href="#top"
          className="landing-header-brand"
          aria-label="Mèo Béo — Về đầu trang"
        >
          <Brand />
        </a>
        <nav
          id="nav-links"
          className={`nav-links${open ? " open" : ""}`}
          aria-label="Điều hướng giới thiệu"
        >
          {links.map(([id, label]) => (
            <a
              key={id}
              href={`#${id}`}
              className={active === id ? "active" : undefined}
              aria-current={active === id ? "location" : undefined}
              onClick={() => setOpen(false)}
            >
              {label}
            </a>
          ))}
        </nav>
        <div className="landing-header-actions">
          {authenticated ? (
            <>
              <AccountAvatar
                key={avatarUrl}
                name={user?.full_name || "Gia sư"}
                url={avatarUrl}
              />
              <Link
                href="/dashboard"
                prefetch={false}
                className="btn landing-dashboard"
                aria-label="Tổng quan sổ gia sư"
                title="Tổng quan sổ gia sư"
              >
                <LayoutDashboard className="icon" aria-hidden="true" />
                <span className="landing-dashboard-label">Tổng quan</span>
              </Link>
            </>
          ) : (
            <Link
              href="/login"
              prefetch={false}
              className="btn landing-login"
              onClick={() => setOpen(false)}
            >
              Đăng nhập
            </Link>
          )}
          <button
            id="menu-toggle"
            className="btn menu-toggle"
            type="button"
            aria-label={open ? "Đóng menu" : "Mở menu"}
            aria-expanded={open}
            aria-controls="nav-links"
            onClick={() => setOpen(!open)}
          >
            {open ? (
              <X className="icon" aria-hidden />
            ) : (
              <Menu className="icon" aria-hidden />
            )}
          </button>
        </div>
      </div>
      <div className="progress" style={{ width: `${progress}%` }} aria-hidden />
    </header>
  );
}
