'use client';

import { useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  ImagePlus,
  Loader2,
  Plus,
  Trash2,
  Video,
} from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input, Textarea } from '@/components/ui/input';
import type { TutorLandingConfig } from '@/constants/tutor-info.constant';
import { tutorIntroService } from '../services/tutor-intro.service';

export function ImageUploadField({
  label,
  url,
  imageKey,
  onChange,
  hint = 'Tối đa 5 MB (JPEG, PNG, WebP, GIF)',
}: {
  label: string;
  url?: string | null;
  imageKey?: string | null;
  onChange: (next: { url: string | null; key: string | null }) => void;
  hint?: string;
}) {
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploading(true);
    try {
      const oldKey = imageKey;
      const uploaded = await tutorIntroService.uploadImage(file);
      onChange({ url: uploaded.url, key: uploaded.key });
      if (oldKey && oldKey !== uploaded.key) {
        void tutorIntroService.deleteImage(oldKey).catch(() => undefined);
      }
      toast.success('Đã tải ảnh lên');
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : 'Không thể tải ảnh lên.',
      );
    } finally {
      setUploading(false);
    }
  }

  function handleDelete() {
    const oldKey = imageKey;
    onChange({ url: null, key: null });
    if (oldKey) {
      void tutorIntroService.deleteImage(oldKey).catch(() => undefined);
    }
    toast.success('Đã xóa ảnh');
  }

  return (
    <div className="grid gap-1.5">
      <span className="text-xs font-extrabold uppercase text-muted-foreground">
        {label}
      </span>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        hidden
        onChange={handleFileChange}
      />
      <div className="flex flex-wrap items-center gap-3">
        {url && (
          <img
            src={url}
            alt={label}
            className="h-14 w-14 rounded-lg border-2 border-border object-cover"
          />
        )}
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            size="sm"
            variant="secondary"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
          >
            {uploading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <ImagePlus className="h-3.5 w-3.5" />
            )}
            {uploading ? 'Đang tải...' : url ? 'Đổi ảnh' : 'Tải ảnh lên'}
          </Button>
          {url && (
            <Button
              type="button"
              size="sm"
              variant="destructive"
              disabled={uploading}
              onClick={handleDelete}
            >
              <Trash2 className="h-3.5 w-3.5" />
              Xóa ảnh
            </Button>
          )}
        </div>
      </div>
      {!url && <span className="text-[11px] text-muted-foreground">{hint}</span>}
    </div>
  );
}

export function VideoUploadField({
  label,
  url,
  videoKey,
  onChange,
  hint = 'Tối đa 50 MB (MP4, WebM, MOV, OGG)',
}: {
  label: string;
  url?: string | null;
  videoKey?: string | null;
  onChange: (next: { url: string | null; key: string | null }) => void;
  hint?: string;
}) {
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploading(true);
    try {
      const oldKey = videoKey;
      const uploaded = await tutorIntroService.uploadVideo(file);
      onChange({ url: uploaded.url, key: uploaded.key });
      if (oldKey && oldKey !== uploaded.key) {
        void tutorIntroService.deleteImage(oldKey).catch(() => undefined);
      }
      toast.success('Đã tải video lên');
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : 'Không thể tải video lên.',
      );
    } finally {
      setUploading(false);
    }
  }

  function handleDelete() {
    const oldKey = videoKey;
    onChange({ url: null, key: null });
    if (oldKey) {
      void tutorIntroService.deleteImage(oldKey).catch(() => undefined);
    }
    toast.success('Đã xóa video');
  }

  return (
    <div className="grid gap-1.5">
      <span className="text-xs font-extrabold uppercase text-muted-foreground">
        {label}
      </span>
      <input
        ref={inputRef}
        type="file"
        accept="video/mp4,video/webm,video/quicktime,video/ogg"
        hidden
        onChange={handleFileChange}
      />
      <div className="flex flex-wrap items-center gap-3">
        {url && (
          <video
            src={url}
            controls
            preload="metadata"
            className="h-40 w-24 rounded-lg border-2 border-border bg-black object-cover"
          />
        )}
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            size="sm"
            variant="secondary"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
          >
            {uploading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Video className="h-3.5 w-3.5" />
            )}
            {uploading ? 'Đang tải...' : url ? 'Đổi video' : 'Tải video lên'}
          </Button>
          {url && (
            <Button
              type="button"
              size="sm"
              variant="destructive"
              disabled={uploading}
              onClick={handleDelete}
            >
              <Trash2 className="h-3.5 w-3.5" />
              Xóa video
            </Button>
          )}
        </div>
      </div>
      {!url && <span className="text-[11px] text-muted-foreground">{hint}</span>}
    </div>
  );
}

export function SectionAccordion({
  title,
  visible,
  onToggleVisible,
  defaultOpen = false,
  children,
}: {
  title: string;
  visible?: boolean;
  onToggleVisible?: (next: boolean) => void;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="border-2 bg-card">
      <div className="flex flex-wrap items-center justify-between gap-2 bg-muted/40 px-4 py-3">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="flex flex-1 items-center gap-2 text-left text-sm font-extrabold"
        >
          {open ? (
            <ChevronUp className="h-4 w-4 shrink-0" />
          ) : (
            <ChevronDown className="h-4 w-4 shrink-0" />
          )}
          <span>{title}</span>
        </button>
        {typeof visible === 'boolean' && onToggleVisible && (
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-bold">
            <input
              type="checkbox"
              className="h-4 w-4 accent-[#e88ec6]"
              checked={visible}
              onChange={(e) => onToggleVisible(e.target.checked)}
            />
            <Badge tone={visible ? 'mint' : 'neutral'}>
              {visible ? 'Đang hiện' : 'Đang ẩn'}
            </Badge>
          </label>
        )}
      </div>
      {open && <div className="grid gap-4 border-t-2 p-4">{children}</div>}
    </div>
  );
}

export function StringListEditor({
  label,
  items,
  placeholder = 'Nhập nội dung...',
  addLabel = 'Thêm mục',
  onChange,
}: {
  label: string;
  items: string[];
  placeholder?: string;
  addLabel?: string;
  onChange: (next: string[]) => void;
}) {
  return (
    <div className="grid gap-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-extrabold uppercase text-muted-foreground">
          {label} ({items.length})
        </span>
        <Button
          type="button"
          size="sm"
          variant="secondary"
          onClick={() => onChange([...items, ''])}
        >
          <Plus className="h-3.5 w-3.5" />
          {addLabel}
        </Button>
      </div>
      {items.length === 0 ? (
        <p className="border-2 border-dashed p-3 text-center text-xs text-muted-foreground">
          Chưa có mục nào.
        </p>
      ) : (
        <div className="grid gap-2">
          {items.map((val, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <Input
                value={val}
                placeholder={placeholder}
                onChange={(e) =>
                  onChange(items.map((it, k) => (k === idx ? e.target.value : it)))
                }
              />
              <Button
                type="button"
                size="icon"
                variant="ghost"
                onClick={() => onChange(items.filter((_, k) => k !== idx))}
              >
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function BrandAndHeroSections({
  cfg,
  setCfg,
}: {
  cfg: TutorLandingConfig;
  setCfg: React.Dispatch<React.SetStateAction<TutorLandingConfig>>;
}) {
  return (
    <>
      <SectionAccordion title="1. Thương hiệu & Thanh điều hướng" defaultOpen>
        <div className="grid gap-3 sm:grid-cols-3">
          <Field id="ed-brand-icon" label="Ký tự logo">
            <Input
              id="ed-brand-icon"
              value={cfg.brand.iconChar}
              onChange={(e) =>
                setCfg((p) => ({
                  ...p,
                  brand: { ...p.brand, iconChar: e.target.value },
                }))
              }
            />
          </Field>
          <Field id="ed-brand-name" label="Tên thương hiệu">
            <Input
              id="ed-brand-name"
              value={cfg.brand.name}
              onChange={(e) =>
                setCfg((p) => ({
                  ...p,
                  brand: { ...p.brand, name: e.target.value },
                }))
              }
            />
          </Field>
          <Field id="ed-brand-tag" label="Phụ đề nhỏ">
            <Input
              id="ed-brand-tag"
              value={cfg.brand.tagline}
              onChange={(e) =>
                setCfg((p) => ({
                  ...p,
                  brand: { ...p.brand, tagline: e.target.value },
                }))
              }
            />
          </Field>
        </div>
        <Field id="ed-brand-cta" label="Nút CTA trên thanh menu">
          <Input
            id="ed-brand-cta"
            value={cfg.brand.ctaLabel}
            onChange={(e) =>
              setCfg((p) => ({
                ...p,
                brand: { ...p.brand, ctaLabel: e.target.value },
              }))
            }
          />
        </Field>
        <div className="grid gap-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase text-muted-foreground">
              Các mục trên menu ({cfg.brand.navLinks.length})
            </span>
            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={() =>
                setCfg((p) => ({
                  ...p,
                  brand: {
                    ...p.brand,
                    navLinks: [
                      ...p.brand.navLinks,
                      { label: 'Mục mới', href: '#about' },
                    ],
                  },
                }))
              }
            >
              <Plus className="h-3.5 w-3.5" />
              Thêm link
            </Button>
          </div>
          {cfg.brand.navLinks.map((link, idx) => (
            <div
              key={idx}
              className="grid grid-cols-[1fr_1fr_auto] items-center gap-2"
            >
              <Input
                value={link.label}
                placeholder="Nhãn hiển thị"
                onChange={(e) =>
                  setCfg((p) => ({
                    ...p,
                    brand: {
                      ...p.brand,
                      navLinks: p.brand.navLinks.map((l, k) =>
                        k === idx ? { ...l, label: e.target.value } : l,
                      ),
                    },
                  }))
                }
              />
              <Input
                value={link.href}
                placeholder="#about"
                onChange={(e) =>
                  setCfg((p) => ({
                    ...p,
                    brand: {
                      ...p.brand,
                      navLinks: p.brand.navLinks.map((l, k) =>
                        k === idx ? { ...l, href: e.target.value } : l,
                      ),
                    },
                  }))
                }
              />
              <Button
                type="button"
                size="icon"
                variant="ghost"
                onClick={() =>
                  setCfg((p) => ({
                    ...p,
                    brand: {
                      ...p.brand,
                      navLinks: p.brand.navLinks.filter((_, k) => k !== idx),
                    },
                  }))
                }
              >
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            </div>
          ))}
        </div>
      </SectionAccordion>

      <SectionAccordion title="2. Phần mở đầu (Hero) & Sổ tay tương tác">
        <Field id="ed-hero-eye" label="Nhãn nhỏ (Eyebrow)">
          <Input
            id="ed-hero-eye"
            value={cfg.hero.eyebrow}
            onChange={(e) =>
              setCfg((p) => ({
                ...p,
                hero: { ...p.hero, eyebrow: e.target.value },
              }))
            }
          />
        </Field>
        <div className="grid gap-3 sm:grid-cols-3">
          <Field id="ed-hero-t1" label="Tiêu đề dòng 1">
            <Input
              id="ed-hero-t1"
              value={cfg.hero.titleLine1}
              onChange={(e) =>
                setCfg((p) => ({
                  ...p,
                  hero: { ...p.hero, titleLine1: e.target.value },
                }))
              }
            />
          </Field>
          <Field id="ed-hero-t2" label="Tiêu đề dòng 2 (trước highlight)">
            <Input
              id="ed-hero-t2"
              value={cfg.hero.titleLine2Prefix}
              onChange={(e) =>
                setCfg((p) => ({
                  ...p,
                  hero: { ...p.hero, titleLine2Prefix: e.target.value },
                }))
              }
            />
          </Field>
          <Field id="ed-hero-hl" label="Từ khóa nổi bật (Highlight)">
            <Input
              id="ed-hero-hl"
              value={cfg.hero.titleHighlight}
              onChange={(e) =>
                setCfg((p) => ({
                  ...p,
                  hero: { ...p.hero, titleHighlight: e.target.value },
                }))
              }
            />
          </Field>
        </div>
        <Field id="ed-hero-sub" label="Dòng chữ viết tay">
          <Input
            id="ed-hero-sub"
            value={cfg.hero.subHand}
            onChange={(e) =>
              setCfg((p) => ({
                ...p,
                hero: { ...p.hero, subHand: e.target.value },
              }))
            }
          />
        </Field>
        <Field id="ed-hero-desc" label="Đoạn giới thiệu">
          <Textarea
            id="ed-hero-desc"
            rows={3}
            value={cfg.hero.description}
            onChange={(e) =>
              setCfg((p) => ({
                ...p,
                hero: { ...p.hero, description: e.target.value },
              }))
            }
          />
        </Field>
        <StringListEditor
          label="Thẻ tag ngắn (Facts)"
          items={cfg.hero.facts}
          addLabel="Thêm tag"
          onChange={(facts) =>
            setCfg((p) => ({ ...p, hero: { ...p.hero, facts } }))
          }
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <Field id="ed-hero-cta1" label="Nút chính">
            <Input
              id="ed-hero-cta1"
              value={cfg.hero.primaryCtaLabel}
              onChange={(e) =>
                setCfg((p) => ({
                  ...p,
                  hero: { ...p.hero, primaryCtaLabel: e.target.value },
                }))
              }
            />
          </Field>
          <Field id="ed-hero-cta2" label="Nút phụ">
            <Input
              id="ed-hero-cta2"
              value={cfg.hero.secondaryCtaLabel}
              onChange={(e) =>
                setCfg((p) => ({
                  ...p,
                  hero: { ...p.hero, secondaryCtaLabel: e.target.value },
                }))
              }
            />
          </Field>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <Field id="ed-hero-sticky" label="Giấy note dán góc">
            <Textarea
              id="ed-hero-sticky"
              rows={2}
              value={cfg.hero.stickyNote}
              onChange={(e) =>
                setCfg((p) => ({
                  ...p,
                  hero: { ...p.hero, stickyNote: e.target.value },
                }))
              }
            />
          </Field>
          <Field id="ed-hero-mascot" label="Chữ ảnh mèo mascot">
            <Textarea
              id="ed-hero-mascot"
              rows={2}
              value={cfg.hero.mascotCaption}
              onChange={(e) =>
                setCfg((p) => ({
                  ...p,
                  hero: { ...p.hero, mascotCaption: e.target.value },
                }))
              }
            />
          </Field>
          <Field id="ed-hero-cap" label="Chú thích dưới sổ">
            <Input
              id="ed-hero-cap"
              value={cfg.hero.artCaption}
              onChange={(e) =>
                setCfg((p) => ({
                  ...p,
                  hero: { ...p.hero, artCaption: e.target.value },
                }))
              }
            />
          </Field>
        </div>
        <ImageUploadField
          label="Ảnh góc sổ (Mascot mèo)"
          url={cfg.hero.mascotUrl}
          imageKey={cfg.hero.mascotKey}
          hint="Nếu chưa tải ảnh, mặc định hiển thị hình mèo minh họa."
          onChange={({ url, key }) =>
            setCfg((p) => ({
              ...p,
              hero: { ...p.hero, mascotUrl: url, mascotKey: key },
            }))
          }
        />

        {/* Notebook Words */}
        <div className="grid gap-2 border-t pt-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase text-muted-foreground">
              Sổ tay tương tác · Từ mới ({cfg.notebook.words.length})
            </span>
            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={() =>
                setCfg((p) => ({
                  ...p,
                  notebook: {
                    ...p.notebook,
                    words: [
                      ...p.notebook.words,
                      { hanzi: '新', pinyin: 'xīn', meaning: 'mới' },
                    ],
                  },
                }))
              }
            >
              <Plus className="h-3.5 w-3.5" />
              Thêm chữ
            </Button>
          </div>
          {cfg.notebook.words.map((w, idx) => (
            <div
              key={idx}
              className="grid grid-cols-[80px_100px_1fr_auto] items-center gap-2"
            >
              <Input
                value={w.hanzi}
                placeholder="Chữ Hán"
                onChange={(e) =>
                  setCfg((p) => ({
                    ...p,
                    notebook: {
                      ...p.notebook,
                      words: p.notebook.words.map((item, k) =>
                        k === idx ? { ...item, hanzi: e.target.value } : item,
                      ),
                    },
                  }))
                }
              />
              <Input
                value={w.pinyin}
                placeholder="Pinyin"
                onChange={(e) =>
                  setCfg((p) => ({
                    ...p,
                    notebook: {
                      ...p.notebook,
                      words: p.notebook.words.map((item, k) =>
                        k === idx ? { ...item, pinyin: e.target.value } : item,
                      ),
                    },
                  }))
                }
              />
              <Input
                value={w.meaning}
                placeholder="Nghĩa tiếng Việt"
                onChange={(e) =>
                  setCfg((p) => ({
                    ...p,
                    notebook: {
                      ...p.notebook,
                      words: p.notebook.words.map((item, k) =>
                        k === idx ? { ...item, meaning: e.target.value } : item,
                      ),
                    },
                  }))
                }
              />
              <Button
                type="button"
                size="icon"
                variant="ghost"
                onClick={() =>
                  setCfg((p) => ({
                    ...p,
                    notebook: {
                      ...p.notebook,
                      words: p.notebook.words.filter((_, k) => k !== idx),
                    },
                  }))
                }
              >
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            </div>
          ))}
        </div>

        {/* Notebook Sentences */}
        <div className="grid gap-2 border-t pt-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase text-muted-foreground">
              Sổ tay tương tác · Câu ví dụ ({cfg.notebook.sentences.length})
            </span>
            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={() =>
                setCfg((p) => ({
                  ...p,
                  notebook: {
                    ...p.notebook,
                    sentences: [
                      ...p.notebook.sentences,
                      { hanzi: '你好', sub: 'nǐ hǎo · Xin chào 🔊' },
                    ],
                  },
                }))
              }
            >
              <Plus className="h-3.5 w-3.5" />
              Thêm câu
            </Button>
          </div>
          {cfg.notebook.sentences.map((s, idx) => (
            <div
              key={idx}
              className="grid grid-cols-[1fr_1fr_auto] items-center gap-2"
            >
              <Input
                value={s.hanzi}
                placeholder="Câu tiếng Trung"
                onChange={(e) =>
                  setCfg((p) => ({
                    ...p,
                    notebook: {
                      ...p.notebook,
                      sentences: p.notebook.sentences.map((item, k) =>
                        k === idx ? { ...item, hanzi: e.target.value } : item,
                      ),
                    },
                  }))
                }
              />
              <Input
                value={s.sub}
                placeholder="Pinyin & nghĩa"
                onChange={(e) =>
                  setCfg((p) => ({
                    ...p,
                    notebook: {
                      ...p.notebook,
                      sentences: p.notebook.sentences.map((item, k) =>
                        k === idx ? { ...item, sub: e.target.value } : item,
                      ),
                    },
                  }))
                }
              />
              <Button
                type="button"
                size="icon"
                variant="ghost"
                onClick={() =>
                  setCfg((p) => ({
                    ...p,
                    notebook: {
                      ...p.notebook,
                      sentences: p.notebook.sentences.filter(
                        (_, k) => k !== idx,
                      ),
                    },
                  }))
                }
              >
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            </div>
          ))}
        </div>
      </SectionAccordion>

      <SectionAccordion
        title="3. Dải chữ chạy (Ribbon)"
        visible={cfg.visibility.ribbon}
        onToggleVisible={(v) =>
          setCfg((p) => ({ ...p, visibility: { ...p.visibility, ribbon: v } }))
        }
      >
        <StringListEditor
          label="Các cụm từ trên dải chạy"
          items={cfg.ribbonItems}
          addLabel="Thêm cụm từ"
          onChange={(ribbonItems) => setCfg((p) => ({ ...p, ribbonItems }))}
        />
      </SectionAccordion>
    </>
  );
}
