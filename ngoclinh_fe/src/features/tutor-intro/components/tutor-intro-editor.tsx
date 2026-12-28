'use client';

import { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  Eye,
  Loader2,
  Maximize2,
  Minimize2,
  RotateCcw,
  Save,
} from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  DEFAULT_TUTOR_LANDING,
  mergeTutorLandingConfig,
  type TutorLandingConfig,
} from '@/constants/tutor-info.constant';
import { useQueryClient } from '@tanstack/react-query';
import {
  tutorIntroKeys,
  useSaveTutorIntroMutation,
} from '../queries/useTutorIntroQuery';
import { tutorIntroService } from '../services/tutor-intro.service';
import type {
  CheckSlugResult,
  TutorIntroAdminData,
} from '../types/tutor-intro.types';
import { BrandAndHeroSections } from './tutor-intro-editor-sections';
import { MiddleAndBottomSections } from './tutor-intro-editor-sections-2';
import { TutorLandingView } from './tutor-landing-view';

function toSlugDraft(raw: string): string {
  return raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+/, '');
}

export function TutorIntroEditor({
  initialData,
}: {
  initialData: TutorIntroAdminData;
}) {
  const queryClient = useQueryClient();
  const saveMutation = useSaveTutorIntroMutation();

  const [slug, setSlug] = useState(initialData.slug);
  const [isPublished, setIsPublished] = useState(initialData.is_published);
  const [rowVersion, setRowVersion] = useState(initialData.row_version);
  const [cfg, setCfg] = useState<TutorLandingConfig>(() =>
    mergeTutorLandingConfig(initialData.landing_config),
  );

  useEffect(() => {
    setRowVersion(initialData.row_version);
  }, [initialData.row_version]);

  const [mobilePreview, setMobilePreview] = useState(false);
  const [fullscreenPreview, setFullscreenPreview] = useState(false);
  const [slugStatus, setSlugStatus] = useState<CheckSlugResult | null>(null);
  const [checkingSlug, setCheckingSlug] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!fullscreenPreview) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setFullscreenPreview(false);
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [fullscreenPreview]);

  useEffect(() => {
    const clean = slug.trim();
    if (!clean) {
      setSlugStatus({
        slug: '',
        available: false,
        reason: 'Vui lòng nhập đường dẫn riêng.',
      });
      return;
    }
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setCheckingSlug(true);
      try {
        const res = await tutorIntroService.checkSlug(clean, controller.signal);
        setSlugStatus(res);
      } catch {
        // Ignore aborted or transient errors while typing
      } finally {
        setCheckingSlug(false);
      }
    }, 350);
    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [slug]);

  const publicPath = `/tutor/${slug || initialData.slug}`;
  const publicUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}${publicPath}`
      : publicPath;

  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(publicUrl);
      setCopied(true);
      toast.success('Đã sao chép đường dẫn trang giới thiệu');
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error('Không thể sao chép tự động, hãy copy từ thanh địa chỉ.');
    }
  }

  function handleResetDefault() {
    setCfg(mergeTutorLandingConfig(DEFAULT_TUTOR_LANDING));
    toast.info('Đã khôi phục nội dung mẫu mặc định (bấm Lưu để áp dụng).');
  }

  async function handleSave() {
    try {
      const saved = await saveMutation.mutateAsync({
        slug,
        is_published: isPublished,
        landing_config: cfg,
        row_version: rowVersion,
      });
      setSlug(saved.slug);
      setRowVersion(saved.row_version);
      toast.success('Đã lưu trang giới thiệu');
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Không thể lưu trang giới thiệu.';
      if (msg.includes('phiên khác')) {
        void queryClient.invalidateQueries({ queryKey: tutorIntroKeys.me });
      }
      toast.error(msg);
    }
  }

  return (
    <div className="flex flex-col gap-5">
      {/* Top Control Bar */}
      <Card tone="yellow" className="flex flex-col gap-4 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex cursor-pointer items-center gap-2.5 border-2 bg-card px-3 py-1.5 text-sm font-bold">
              <input
                type="checkbox"
                className="h-4 w-4 accent-[#e88ec6]"
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
              />
              <span>Hiển thị công khai</span>
            </label>
            <Badge tone={isPublished ? 'mint' : 'neutral'}>
              {isPublished ? 'Đang công khai' : 'Đang ẩn (nháp)'}
            </Badge>
            <span className="text-xs font-semibold text-muted-foreground">
              Lượt xem: <strong>{initialData.view_count}</strong>
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              className="xl:hidden"
              onClick={() => setMobilePreview((v) => !v)}
            >
              <Eye className="h-4 w-4" />
              {mobilePreview ? 'Quay lại soạn thảo' : 'Xem trước'}
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setFullscreenPreview(true)}
            >
              <Maximize2 className="h-4 w-4" />
              Xem trước toàn trang
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={handleResetDefault}
            >
              <RotateCcw className="h-4 w-4" />
              Khôi phục mẫu
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={handleCopyLink}
            >
              {copied ? (
                <Check className="h-4 w-4" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
              {copied ? 'Đã chép link' : 'Sao chép link'}
            </Button>
            <a
              href={publicPath}
              target="_blank"
              rel="noreferrer"
              className={buttonVariants({ variant: 'secondary', size: 'sm' })}
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Mở trang public
            </a>
            <Button
              type="button"
              size="sm"
              onClick={handleSave}
              disabled={saveMutation.isPending}
            >
              {saveMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              Lưu thay đổi
            </Button>
          </div>
        </div>

        {/* Slug Bar */}
        <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center">
          <label
            htmlFor="tutor-intro-slug"
            className="shrink-0 text-xs font-extrabold uppercase text-muted-foreground"
          >
            Đường dẫn public:
          </label>
          <div className="flex flex-1 items-center overflow-hidden border-2 bg-card">
            <span className="border-r-2 bg-muted px-3 py-2 text-xs font-bold text-muted-foreground">
              /tutor/
            </span>
            <input
              id="tutor-intro-slug"
              type="text"
              value={slug}
              onChange={(e) => setSlug(toSlugDraft(e.target.value))}
              placeholder="ngoc-linh"
              className="w-full px-3 py-2 text-sm font-bold outline-none"
            />
          </div>
          <div className="text-xs font-bold">
            {checkingSlug ? (
              <span className="text-muted-foreground">Đang kiểm tra...</span>
            ) : slugStatus?.available ? (
              <Badge tone="mint">✓ Đường dẫn hợp lệ</Badge>
            ) : slugStatus?.reason ? (
              <span className="text-destructive">{slugStatus.reason}</span>
            ) : null}
          </div>
        </div>
      </Card>

      {/* Main Split Layout: Editor (left) + Live Preview (right) */}
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
        <div
          className={`grid gap-3 ${mobilePreview ? 'hidden xl:grid' : 'grid'}`}
        >
          <BrandAndHeroSections cfg={cfg} setCfg={setCfg} />
          <MiddleAndBottomSections cfg={cfg} setCfg={setCfg} />
        </div>

        <div
          className={`sticky top-4 flex flex-col overflow-hidden border-2 bg-card shadow-paper-mint ${
            mobilePreview ? 'flex' : 'hidden xl:flex'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 bg-muted/60 px-3.5 py-2.5">
            <div className="flex items-center gap-2">
              <Eye className="h-4 w-4" />
              <span className="text-xs font-extrabold uppercase">
                Xem trước trực tiếp
              </span>
              <span className="hidden text-xs text-muted-foreground sm:inline">
                ({publicPath})
              </span>
            </div>
            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={() => setFullscreenPreview(true)}
            >
              <Maximize2 className="h-3.5 w-3.5" />
              Phóng to
            </Button>
          </div>
          <div className="max-h-[calc(100vh-190px)] overflow-y-auto">
            <TutorLandingView rawConfig={cfg} preview />
          </div>
        </div>
      </div>

      {/* Fullscreen Preview Overlay */}
      {fullscreenPreview && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Xem trước toàn trang"
          className="fixed inset-0 z-50 flex flex-col bg-background"
        >
          <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b-2 bg-card px-4 py-3 shadow-sm">
            <div className="flex items-center gap-2.5">
              <Eye className="h-4 w-4" />
              <strong className="text-sm font-extrabold">
                Xem trước toàn trang
              </strong>
              <Badge tone="mint">{publicPath}</Badge>
            </div>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                size="sm"
                onClick={handleSave}
                disabled={saveMutation.isPending}
              >
                {saveMutation.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                Lưu thay đổi
              </Button>
              <Button
                type="button"
                size="sm"
                variant="secondary"
                onClick={() => setFullscreenPreview(false)}
              >
                <Minimize2 className="h-4 w-4" />
                Thu nhỏ / Đóng
              </Button>
            </div>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto">
            <TutorLandingView rawConfig={cfg} preview />
          </div>
        </div>
      )}
    </div>
  );
}
