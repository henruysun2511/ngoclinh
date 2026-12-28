'use client';

import { Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input, Textarea } from '@/components/ui/input';
import type {
  TutorLandingConfig,
  TutorSocialPlatform,
} from '@/constants/tutor-info.constant';
import { tutorIntroService } from '../services/tutor-intro.service';
import {
  ImageUploadField,
  SectionAccordion,
  StringListEditor,
  VideoUploadField,
} from './tutor-intro-editor-sections';

const SOCIAL_PLATFORM_OPTIONS: Array<{
  value: TutorSocialPlatform;
  label: string;
}> = [
  { value: 'facebook', label: 'Facebook' },
  { value: 'zalo', label: 'Zalo' },
  { value: 'tiktok', label: 'TikTok' },
  { value: 'youtube', label: 'YouTube' },
  { value: 'instagram', label: 'Instagram' },
  { value: 'linkedin', label: 'LinkedIn' },
  { value: 'github', label: 'GitHub' },
  { value: 'threads', label: 'Threads' },
  { value: 'website', label: 'Website' },
];

export function MiddleAndBottomSections({
  cfg,
  setCfg,
}: {
  cfg: TutorLandingConfig;
  setCfg: React.Dispatch<React.SetStateAction<TutorLandingConfig>>;
}) {
  return (
    <>
      {/* 4. About */}
      <SectionAccordion
        title="4. Về cô (About)"
        visible={cfg.visibility.about}
        onToggleVisible={(v) =>
          setCfg((p) => ({ ...p, visibility: { ...p.visibility, about: v } }))
        }
      >
        <div className="grid gap-3 sm:grid-cols-3">
          <Field id="ed-about-eye" label="Nhãn nhỏ (Eyebrow)">
            <Input
              id="ed-about-eye"
              value={cfg.about.eyebrow}
              onChange={(e) =>
                setCfg((p) => ({
                  ...p,
                  about: { ...p.about, eyebrow: e.target.value },
                }))
              }
            />
          </Field>
          <Field id="ed-about-t1" label="Tiêu đề dòng 1">
            <Input
              id="ed-about-t1"
              value={cfg.about.titleLine1}
              onChange={(e) =>
                setCfg((p) => ({
                  ...p,
                  about: { ...p.about, titleLine1: e.target.value },
                }))
              }
            />
          </Field>
          <Field id="ed-about-hl" label="Tiêu đề dòng 2 (Highlight)">
            <Input
              id="ed-about-hl"
              value={cfg.about.titleHighlight}
              onChange={(e) =>
                setCfg((p) => ({
                  ...p,
                  about: { ...p.about, titleHighlight: e.target.value },
                }))
              }
            />
          </Field>
        </div>

        <div className="grid gap-3 border-t pt-3 sm:grid-cols-2">
          <Field id="ed-about-desc" label='Thẻ "Cách dạy" (cột trái)'>
            <Textarea
              id="ed-about-desc"
              rows={4}
              value={cfg.about.description}
              onChange={(e) =>
                setCfg((p) => ({
                  ...p,
                  about: { ...p.about, description: e.target.value },
                }))
              }
            />
          </Field>
          <StringListEditor
            label='Bảng kẹp "Đồng hành" (cột trái)'
            items={cfg.about.checks}
            addLabel="Thêm ý"
            onChange={(checks) =>
              setCfg((p) => ({ ...p, about: { ...p.about, checks } }))
            }
          />
        </div>

        <div className="grid gap-3 border-t pt-3">
          <ImageUploadField
            label="Ảnh đại diện trên Polaroid (cột giữa)"
            url={cfg.about.avatarUrl}
            imageKey={cfg.about.avatarKey}
            hint="Nếu chưa tải ảnh, mặc định hiển thị ảnh minh họa của cô."
            onChange={({ url, key }) =>
              setCfg((p) => ({
                ...p,
                about: { ...p.about, avatarUrl: url, avatarKey: key },
              }))
            }
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <Field id="ed-about-name" label="Tên dưới ảnh Polaroid">
              <Input
                id="ed-about-name"
                value={cfg.about.fullName}
                onChange={(e) =>
                  setCfg((p) => ({
                    ...p,
                    about: { ...p.about, fullName: e.target.value },
                  }))
                }
              />
            </Field>
            <Field id="ed-about-greet" label="Lời chào viết tay dưới tên">
              <Input
                id="ed-about-greet"
                value={cfg.about.greeting}
                onChange={(e) =>
                  setCfg((p) => ({
                    ...p,
                    about: { ...p.about, greeting: e.target.value },
                  }))
                }
              />
            </Field>
          </div>
        </div>

        <div className="grid gap-3 border-t pt-3">
          <Field id="ed-about-role" label='Thẻ gia sư · Mục "Dạy" (cột phải)'>
            <Input
              id="ed-about-role"
              value={cfg.about.roleSubtitle}
              onChange={(e) =>
                setCfg((p) => ({
                  ...p,
                  about: { ...p.about, roleSubtitle: e.target.value },
                }))
              }
            />
          </Field>
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase text-muted-foreground">
              Các dòng khác trên Thẻ gia sư ({cfg.about.profileRows.length})
            </span>
            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={() =>
                setCfg((p) => ({
                  ...p,
                  about: {
                    ...p.about,
                    profileRows: [
                      ...p.about.profileRows,
                      { label: 'Mục mới', value: 'Nội dung' },
                    ],
                  },
                }))
              }
            >
              <Plus className="h-3.5 w-3.5" />
              Thêm dòng
            </Button>
          </div>
          {cfg.about.profileRows.map((row, idx) => (
            <div
              key={idx}
              className="grid grid-cols-[1fr_1fr_auto] items-center gap-2"
            >
              <Input
                value={row.label}
                placeholder="Nhãn"
                onChange={(e) =>
                  setCfg((p) => ({
                    ...p,
                    about: {
                      ...p.about,
                      profileRows: p.about.profileRows.map((r, k) =>
                        k === idx ? { ...r, label: e.target.value } : r,
                      ),
                    },
                  }))
                }
              />
              <Input
                value={row.value}
                placeholder="Giá trị"
                onChange={(e) =>
                  setCfg((p) => ({
                    ...p,
                    about: {
                      ...p.about,
                      profileRows: p.about.profileRows.map((r, k) =>
                        k === idx ? { ...r, value: e.target.value } : r,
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
                    about: {
                      ...p.about,
                      profileRows: p.about.profileRows.filter(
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
          <Field id="ed-about-quote" label='Bong bóng "Lời nhắn" (cột phải)'>
            <Textarea
              id="ed-about-quote"
              rows={2}
              value={cfg.about.quote}
              onChange={(e) =>
                setCfg((p) => ({
                  ...p,
                  about: { ...p.about, quote: e.target.value },
                }))
              }
            />
          </Field>
        </div>
      </SectionAccordion>

      {/* 5. Subjects / Courses */}
      <SectionAccordion
        title="5. Các môn học & Khóa học"
        visible={cfg.visibility.subjects}
        onToggleVisible={(v) =>
          setCfg((p) => ({ ...p, visibility: { ...p.visibility, subjects: v } }))
        }
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <Field id="ed-sub-t1" label="Tiêu đề mục dòng 1">
            <Input
              id="ed-sub-t1"
              value={cfg.subjects.titleLine1}
              onChange={(e) =>
                setCfg((p) => ({
                  ...p,
                  subjects: { ...p.subjects, titleLine1: e.target.value },
                }))
              }
            />
          </Field>
          <Field id="ed-sub-hl" label="Tiêu đề highlight">
            <Input
              id="ed-sub-hl"
              value={cfg.subjects.titleHighlight}
              onChange={(e) =>
                setCfg((p) => ({
                  ...p,
                  subjects: { ...p.subjects, titleHighlight: e.target.value },
                }))
              }
            />
          </Field>
        </div>
        <Field id="ed-sub-desc" label="Mô tả mục">
          <Textarea
            id="ed-sub-desc"
            rows={2}
            value={cfg.subjects.description}
            onChange={(e) =>
              setCfg((p) => ({
                ...p,
                subjects: { ...p.subjects, description: e.target.value },
              }))
            }
          />
        </Field>
        <div className="grid gap-3 border-t pt-3 sm:grid-cols-2">
          <Field id="ed-sub-main-t" label="Khóa học trọng tâm">
            <Input
              id="ed-sub-main-t"
              value={cfg.subjects.mainTitle}
              onChange={(e) =>
                setCfg((p) => ({
                  ...p,
                  subjects: { ...p.subjects, mainTitle: e.target.value },
                }))
              }
            />
          </Field>
          <Field id="ed-sub-main-cta" label="Nút khóa học trọng tâm">
            <Input
              id="ed-sub-main-cta"
              value={cfg.subjects.mainCtaLabel}
              onChange={(e) =>
                setCfg((p) => ({
                  ...p,
                  subjects: { ...p.subjects, mainCtaLabel: e.target.value },
                }))
              }
            />
          </Field>
        </div>
        <Field id="ed-sub-main-d" label="Mô tả khóa học trọng tâm">
          <Textarea
            id="ed-sub-main-d"
            rows={2}
            value={cfg.subjects.mainDescription}
            onChange={(e) =>
              setCfg((p) => ({
                ...p,
                subjects: { ...p.subjects, mainDescription: e.target.value },
              }))
            }
          />
        </Field>

        <div className="grid gap-2 border-t pt-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase text-muted-foreground">
              Danh sách khóa học phụ ({cfg.subjects.secondary.length})
            </span>
            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={() =>
                setCfg((p) => ({
                  ...p,
                  subjects: {
                    ...p.subjects,
                    secondary: [
                      ...p.subjects.secondary,
                      {
                        symbol: '✦',
                        title: 'Khóa học mới',
                        description: 'Mô tả khóa học...',
                        actionLabel: 'Tư vấn thêm →',
                      },
                    ],
                  },
                }))
              }
            >
              <Plus className="h-3.5 w-3.5" />
              Thêm khóa học
            </Button>
          </div>
          {cfg.subjects.secondary.map((item, idx) => (
            <div key={idx} className="grid gap-2 border bg-white p-3">
              <div className="grid grid-cols-[70px_1fr_auto] items-center gap-2">
                <Input
                  value={item.symbol}
                  placeholder="Ký hiệu"
                  onChange={(e) =>
                    setCfg((p) => ({
                      ...p,
                      subjects: {
                        ...p.subjects,
                        secondary: p.subjects.secondary.map((s, k) =>
                          k === idx ? { ...s, symbol: e.target.value } : s,
                        ),
                      },
                    }))
                  }
                />
                <Input
                  value={item.title}
                  placeholder="Tên khóa học"
                  onChange={(e) =>
                    setCfg((p) => ({
                      ...p,
                      subjects: {
                        ...p.subjects,
                        secondary: p.subjects.secondary.map((s, k) =>
                          k === idx ? { ...s, title: e.target.value } : s,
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
                      subjects: {
                        ...p.subjects,
                        secondary: p.subjects.secondary.filter(
                          (_, k) => k !== idx,
                        ),
                      },
                    }))
                  }
                >
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
              <Input
                value={item.description}
                placeholder="Mô tả ngắn"
                onChange={(e) =>
                  setCfg((p) => ({
                    ...p,
                    subjects: {
                      ...p.subjects,
                      secondary: p.subjects.secondary.map((s, k) =>
                        k === idx ? { ...s, description: e.target.value } : s,
                      ),
                    },
                  }))
                }
              />
              <Input
                value={item.actionLabel}
                placeholder="Nhãn nút tư vấn"
                onChange={(e) =>
                  setCfg((p) => ({
                    ...p,
                    subjects: {
                      ...p.subjects,
                      secondary: p.subjects.secondary.map((s, k) =>
                        k === idx ? { ...s, actionLabel: e.target.value } : s,
                      ),
                    },
                  }))
                }
              />
            </div>
          ))}
        </div>
      </SectionAccordion>

      {/* 6. HSK Roadmap */}
      <SectionAccordion
        title="6. Lộ trình HSK & Bài tập minh họa"
        visible={cfg.visibility.hsk}
        onToggleVisible={(v) =>
          setCfg((p) => ({ ...p, visibility: { ...p.visibility, hsk: v } }))
        }
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <Field id="ed-hsk-t1" label="Tiêu đề dòng 1">
            <Input
              id="ed-hsk-t1"
              value={cfg.hsk.titleLine1}
              onChange={(e) =>
                setCfg((p) => ({
                  ...p,
                  hsk: { ...p.hsk, titleLine1: e.target.value },
                }))
              }
            />
          </Field>
          <Field id="ed-hsk-hl" label="Tiêu đề highlight">
            <Input
              id="ed-hsk-hl"
              value={cfg.hsk.titleHighlight}
              onChange={(e) =>
                setCfg((p) => ({
                  ...p,
                  hsk: { ...p.hsk, titleHighlight: e.target.value },
                }))
              }
            />
          </Field>
        </div>
        <Field id="ed-hsk-desc" label="Mô tả chung">
          <Textarea
            id="ed-hsk-desc"
            rows={2}
            value={cfg.hsk.description}
            onChange={(e) =>
              setCfg((p) => ({
                ...p,
                hsk: { ...p.hsk, description: e.target.value },
              }))
            }
          />
        </Field>
        <div className="flex items-center justify-between border-t pt-3">
          <span className="text-xs font-extrabold uppercase text-muted-foreground">
            Các cấp độ ({cfg.hsk.levels.length})
          </span>
          <Button
            type="button"
            size="sm"
            variant="secondary"
            onClick={() =>
              setCfg((p) => ({
                ...p,
                hsk: {
                  ...p.hsk,
                  levels: [
                    ...p.hsk.levels,
                    {
                      key: `lvl-${Date.now()}`,
                      tabTitle: 'Cấp mới',
                      tabSubtitle: 'Mô tả ngắn',
                      hanNumeral: '四',
                      levelLabel: 'CẤP ĐỘ MỚI',
                      routeTitle: 'Mục tiêu lộ trình mới.',
                      routeItems: ['Nội dung học 1', 'Nội dung học 2'],
                      ctaLabel: 'Tư vấn mục tiêu này →',
                      noteSmall: '',
                      quizTitle: 'BÀI TẬP MINH HỌA',
                      quizPrompt: "Let's try! ✎",
                      question: 'Chọn đáp án đúng.',
                      hanzi: '谢谢',
                      answers: ['Cảm ơn', 'Xin lỗi', 'Tạm biệt'],
                      correctIndex: 0,
                      explanation: '谢谢 (xièxie) có nghĩa là cảm ơn.',
                      sampleFoot: 'Bài luyện tự tạo.',
                    },
                  ],
                },
              }))
            }
          >
            <Plus className="h-3.5 w-3.5" />
            Thêm cấp độ
          </Button>
        </div>
        {cfg.hsk.levels.map((lvl, idx) => (
          <div key={lvl.key} className="grid gap-3 border bg-white p-3">
            <div className="flex items-center justify-between gap-2">
              <strong className="text-sm">{lvl.tabTitle || `Cấp độ ${idx + 1}`}</strong>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() =>
                  setCfg((p) => ({
                    ...p,
                    hsk: {
                      ...p.hsk,
                      levels: p.hsk.levels.filter((_, k) => k !== idx),
                    },
                  }))
                }
              >
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            </div>
            <div className="grid gap-2 sm:grid-cols-3">
              <Input
                value={lvl.tabTitle}
                placeholder="Tên tab (HSK 1–2)"
                onChange={(e) =>
                  setCfg((p) => ({
                    ...p,
                    hsk: {
                      ...p.hsk,
                      levels: p.hsk.levels.map((l, k) =>
                        k === idx ? { ...l, tabTitle: e.target.value } : l,
                      ),
                    },
                  }))
                }
              />
              <Input
                value={lvl.tabSubtitle}
                placeholder="Phụ đề tab"
                onChange={(e) =>
                  setCfg((p) => ({
                    ...p,
                    hsk: {
                      ...p.hsk,
                      levels: p.hsk.levels.map((l, k) =>
                        k === idx ? { ...l, tabSubtitle: e.target.value } : l,
                      ),
                    },
                  }))
                }
              />
              <Input
                value={lvl.hanNumeral}
                placeholder="Chữ số Hán (一)"
                onChange={(e) =>
                  setCfg((p) => ({
                    ...p,
                    hsk: {
                      ...p.hsk,
                      levels: p.hsk.levels.map((l, k) =>
                        k === idx ? { ...l, hanNumeral: e.target.value } : l,
                      ),
                    },
                  }))
                }
              />
            </div>
            <Input
              value={lvl.routeTitle}
              placeholder="Tiêu đề lộ trình"
              onChange={(e) =>
                setCfg((p) => ({
                  ...p,
                  hsk: {
                    ...p.hsk,
                    levels: p.hsk.levels.map((l, k) =>
                      k === idx ? { ...l, routeTitle: e.target.value } : l,
                    ),
                  },
                }))
              }
            />
            <StringListEditor
              label="Các ý trong lộ trình"
              items={lvl.routeItems}
              addLabel="Thêm ý"
              onChange={(routeItems) =>
                setCfg((p) => ({
                  ...p,
                  hsk: {
                    ...p.hsk,
                    levels: p.hsk.levels.map((l, k) =>
                      k === idx ? { ...l, routeItems } : l,
                    ),
                  },
                }))
              }
            />
            <div className="grid gap-2 border-t pt-2 sm:grid-cols-2">
              <Input
                value={lvl.hanzi}
                placeholder="Từ / câu tiếng Trung câu đố"
                onChange={(e) =>
                  setCfg((p) => ({
                    ...p,
                    hsk: {
                      ...p.hsk,
                      levels: p.hsk.levels.map((l, k) =>
                        k === idx ? { ...l, hanzi: e.target.value } : l,
                      ),
                    },
                  }))
                }
              />
              <Input
                value={lvl.question}
                placeholder="Câu hỏi"
                onChange={(e) =>
                  setCfg((p) => ({
                    ...p,
                    hsk: {
                      ...p.hsk,
                      levels: p.hsk.levels.map((l, k) =>
                        k === idx ? { ...l, question: e.target.value } : l,
                      ),
                    },
                  }))
                }
              />
            </div>
            <Input
              value={lvl.explanation}
              placeholder="Giải thích đáp án"
              onChange={(e) =>
                setCfg((p) => ({
                  ...p,
                  hsk: {
                    ...p.hsk,
                    levels: p.hsk.levels.map((l, k) =>
                      k === idx ? { ...l, explanation: e.target.value } : l,
                    ),
                  },
                }))
              }
            />
          </div>
        ))}
      </SectionAccordion>

      {/* 7. Achievements (Những cột mốc đáng ghi nhớ) */}
      <SectionAccordion
        title="7. Những cột mốc đáng ghi nhớ (Thành tích)"
        visible={cfg.visibility.achievements}
        onToggleVisible={(v) =>
          setCfg((p) => ({
            ...p,
            visibility: { ...p.visibility, achievements: v },
          }))
        }
      >
        <div className="grid gap-3 sm:grid-cols-3">
          <Field id="ed-ach-eye" label="Nhãn nhỏ (Eyebrow)">
            <Input
              id="ed-ach-eye"
              value={cfg.achievements.eyebrow}
              onChange={(e) =>
                setCfg((p) => ({
                  ...p,
                  achievements: { ...p.achievements, eyebrow: e.target.value },
                }))
              }
            />
          </Field>
          <Field id="ed-ach-t1" label="Tiêu đề dòng 1">
            <Input
              id="ed-ach-t1"
              value={cfg.achievements.titleLine1}
              onChange={(e) =>
                setCfg((p) => ({
                  ...p,
                  achievements: { ...p.achievements, titleLine1: e.target.value },
                }))
              }
            />
          </Field>
          <Field id="ed-ach-hl" label="Tiêu đề dòng 2 (Highlight)">
            <Input
              id="ed-ach-hl"
              value={cfg.achievements.titleHighlight}
              onChange={(e) =>
                setCfg((p) => ({
                  ...p,
                  achievements: {
                    ...p.achievements,
                    titleHighlight: e.target.value,
                  },
                }))
              }
            />
          </Field>
        </div>
        <Field id="ed-ach-desc" label="Mô tả">
          <Input
            id="ed-ach-desc"
            value={cfg.achievements.description}
            onChange={(e) =>
              setCfg((p) => ({
                ...p,
                achievements: { ...p.achievements, description: e.target.value },
              }))
            }
          />
        </Field>
        <div className="flex items-center justify-between border-t pt-3">
          <span className="text-xs font-extrabold uppercase text-muted-foreground">
            Thẻ thành tích / chứng chỉ ({cfg.achievements.items.length})
          </span>
          <Button
            type="button"
            size="sm"
            variant="secondary"
            onClick={() =>
              setCfg((p) => ({
                ...p,
                achievements: {
                  ...p.achievements,
                  items: [
                    ...p.achievements.items,
                    {
                      certTitle: 'HSK',
                      certSubtitle: 'Chứng nhận',
                      tone: 'cream',
                      title: 'Thành tích mới',
                      description: 'Mô tả...',
                      badge: 'Đã xác nhận',
                    },
                  ],
                },
              }))
            }
          >
            <Plus className="h-3.5 w-3.5" />
            Thêm thẻ
          </Button>
        </div>
        {cfg.achievements.items.map((ach, idx) => (
          <div key={idx} className="grid gap-2 border bg-white p-3">
            <div className="grid grid-cols-[1fr_1fr_1fr_auto] items-center gap-2">
              <Input
                value={ach.certTitle}
                placeholder="Chữ trên chứng chỉ"
                onChange={(e) =>
                  setCfg((p) => ({
                    ...p,
                    achievements: {
                      ...p.achievements,
                      items: p.achievements.items.map((a, k) =>
                        k === idx ? { ...a, certTitle: e.target.value } : a,
                      ),
                    },
                  }))
                }
              />
              <Input
                value={ach.title}
                placeholder="Tiêu đề thẻ"
                onChange={(e) =>
                  setCfg((p) => ({
                    ...p,
                    achievements: {
                      ...p.achievements,
                      items: p.achievements.items.map((a, k) =>
                        k === idx ? { ...a, title: e.target.value } : a,
                      ),
                    },
                  }))
                }
              />
              <Input
                value={ach.badge}
                placeholder="Nhãn nhỏ"
                onChange={(e) =>
                  setCfg((p) => ({
                    ...p,
                    achievements: {
                      ...p.achievements,
                      items: p.achievements.items.map((a, k) =>
                        k === idx ? { ...a, badge: e.target.value } : a,
                      ),
                    },
                  }))
                }
              />
              <Button
                type="button"
                size="icon"
                variant="ghost"
                onClick={() => {
                  if (ach.imageKey) {
                    void tutorIntroService
                      .deleteImage(ach.imageKey)
                      .catch(() => undefined);
                  }
                  setCfg((p) => ({
                    ...p,
                    achievements: {
                      ...p.achievements,
                      items: p.achievements.items.filter((_, k) => k !== idx),
                    },
                  }));
                }}
              >
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            </div>
            <Input
              value={ach.description}
              placeholder="Mô tả chi tiết"
              onChange={(e) =>
                setCfg((p) => ({
                  ...p,
                  achievements: {
                    ...p.achievements,
                    items: p.achievements.items.map((a, k) =>
                      k === idx ? { ...a, description: e.target.value } : a,
                    ),
                  },
                }))
              }
            />
            <ImageUploadField
              label="Ảnh chứng chỉ / minh chứng"
              url={ach.imageUrl}
              imageKey={ach.imageKey}
              onChange={({ url, key }) =>
                setCfg((p) => ({
                  ...p,
                  achievements: {
                    ...p.achievements,
                    items: p.achievements.items.map((a, k) =>
                      k === idx ? { ...a, imageUrl: url, imageKey: key } : a,
                    ),
                  },
                }))
              }
            />
          </div>
        ))}
      </SectionAccordion>

      {/* 8. Method & Lesson Flow */}
      <SectionAccordion
        title="8. Phương pháp học & Quy trình buổi học"
        visible={cfg.visibility.method}
        onToggleVisible={(v) =>
          setCfg((p) => ({
            ...p,
            visibility: { ...p.visibility, method: v, lesson: v },
          }))
        }
      >
        <div className="flex items-center justify-between">
          <span className="text-xs font-extrabold uppercase text-muted-foreground">
            Các bước phương pháp ({cfg.method.steps.length})
          </span>
          <Button
            type="button"
            size="sm"
            variant="secondary"
            onClick={() =>
              setCfg((p) => ({
                ...p,
                method: {
                  ...p.method,
                  steps: [
                    ...p.method.steps,
                    { hanChar: '学', title: 'Bước mới', description: 'Mô tả...' },
                  ],
                },
              }))
            }
          >
            <Plus className="h-3.5 w-3.5" />
            Thêm bước
          </Button>
        </div>
        {cfg.method.steps.map((st, idx) => (
          <div
            key={idx}
            className="grid grid-cols-[65px_1fr_1.5fr_auto] items-center gap-2"
          >
            <Input
              value={st.hanChar}
              onChange={(e) =>
                setCfg((p) => ({
                  ...p,
                  method: {
                    ...p.method,
                    steps: p.method.steps.map((s, k) =>
                      k === idx ? { ...s, hanChar: e.target.value } : s,
                    ),
                  },
                }))
              }
            />
            <Input
              value={st.title}
              onChange={(e) =>
                setCfg((p) => ({
                  ...p,
                  method: {
                    ...p.method,
                    steps: p.method.steps.map((s, k) =>
                      k === idx ? { ...s, title: e.target.value } : s,
                    ),
                  },
                }))
              }
            />
            <Input
              value={st.description}
              onChange={(e) =>
                setCfg((p) => ({
                  ...p,
                  method: {
                    ...p.method,
                    steps: p.method.steps.map((s, k) =>
                      k === idx ? { ...s, description: e.target.value } : s,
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
                  method: {
                    ...p.method,
                    steps: p.method.steps.filter((_, k) => k !== idx),
                  },
                }))
              }
            >
              <Trash2 className="h-4 w-4 text-destructive" />
            </Button>
          </div>
        ))}

        <div className="flex items-center justify-between border-t pt-3">
          <span className="text-xs font-extrabold uppercase text-muted-foreground">
            Các chặng trong 1 buổi học ({cfg.lesson.items.length})
          </span>
          <Button
            type="button"
            size="sm"
            variant="secondary"
            onClick={() =>
              setCfg((p) => ({
                ...p,
                lesson: {
                  ...p.lesson,
                  items: [
                    ...p.lesson.items,
                    { duration: '15 phút', title: 'Chặng mới', description: '...' },
                  ],
                },
              }))
            }
          >
            <Plus className="h-3.5 w-3.5" />
            Thêm chặng
          </Button>
        </div>
        {cfg.lesson.items.map((item, idx) => (
          <div key={idx} className="grid gap-2 border bg-white p-3">
            <div className="grid grid-cols-[100px_1fr_1.5fr_auto] items-center gap-2">
              <Input
                value={item.duration}
                onChange={(e) =>
                  setCfg((p) => ({
                    ...p,
                    lesson: {
                      ...p.lesson,
                      items: p.lesson.items.map((it, k) =>
                        k === idx ? { ...it, duration: e.target.value } : it,
                      ),
                    },
                  }))
                }
              />
              <Input
                value={item.title}
                onChange={(e) =>
                  setCfg((p) => ({
                    ...p,
                    lesson: {
                      ...p.lesson,
                      items: p.lesson.items.map((it, k) =>
                        k === idx ? { ...it, title: e.target.value } : it,
                      ),
                    },
                  }))
                }
              />
              <Input
                value={item.description}
                onChange={(e) =>
                  setCfg((p) => ({
                    ...p,
                    lesson: {
                      ...p.lesson,
                      items: p.lesson.items.map((it, k) =>
                        k === idx ? { ...it, description: e.target.value } : it,
                      ),
                    },
                  }))
                }
              />
              <Button
                type="button"
                size="icon"
                variant="ghost"
                onClick={() => {
                  if (item.imageKey) {
                    void tutorIntroService
                      .deleteImage(item.imageKey)
                      .catch(() => undefined);
                  }
                  setCfg((p) => ({
                    ...p,
                    lesson: {
                      ...p.lesson,
                      items: p.lesson.items.filter((_, k) => k !== idx),
                    },
                  }));
                }}
              >
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            </div>
            <ImageUploadField
              label="Ảnh minh họa buổi học (tùy chọn)"
              url={item.imageUrl}
              imageKey={item.imageKey}
              hint="Nếu chưa tải ảnh, mặc định hiển thị khung lớp học mẫu."
              onChange={({ url, key }) =>
                setCfg((p) => ({
                  ...p,
                  lesson: {
                    ...p.lesson,
                    items: p.lesson.items.map((it, k) =>
                      k === idx ? { ...it, imageUrl: url, imageKey: key } : it,
                    ),
                  },
                }))
              }
            />
          </div>
        ))}
      </SectionAccordion>

      {/* 8b. Class Video */}
      <SectionAccordion
        title="8b. Video lớp học (Khoảnh khắc trong lớp)"
        visible={cfg.visibility.classVideo}
        onToggleVisible={(v) =>
          setCfg((p) => ({
            ...p,
            visibility: { ...p.visibility, classVideo: v },
          }))
        }
      >
        <div className="grid gap-3 sm:grid-cols-3">
          <Field id="ed-vid-eye" label="Nhãn nhỏ (Eyebrow)">
            <Input
              id="ed-vid-eye"
              value={cfg.classVideo.eyebrow}
              onChange={(e) =>
                setCfg((p) => ({
                  ...p,
                  classVideo: { ...p.classVideo, eyebrow: e.target.value },
                }))
              }
            />
          </Field>
          <Field id="ed-vid-t1" label="Tiêu đề dòng 1">
            <Input
              id="ed-vid-t1"
              value={cfg.classVideo.titleLine1}
              onChange={(e) =>
                setCfg((p) => ({
                  ...p,
                  classVideo: { ...p.classVideo, titleLine1: e.target.value },
                }))
              }
            />
          </Field>
          <Field id="ed-vid-hl" label="Tiêu đề dòng 2 (Highlight)">
            <Input
              id="ed-vid-hl"
              value={cfg.classVideo.titleHighlight}
              onChange={(e) =>
                setCfg((p) => ({
                  ...p,
                  classVideo: {
                    ...p.classVideo,
                    titleHighlight: e.target.value,
                  },
                }))
              }
            />
          </Field>
        </div>
        <Field id="ed-vid-desc" label="Mô tả">
          <Textarea
            id="ed-vid-desc"
            rows={2}
            value={cfg.classVideo.description}
            onChange={(e) =>
              setCfg((p) => ({
                ...p,
                classVideo: { ...p.classVideo, description: e.target.value },
              }))
            }
          />
        </Field>
        <StringListEditor
          label="Các điểm nổi bật (dấu tích)"
          items={cfg.classVideo.highlights}
          addLabel="Thêm ý"
          onChange={(highlights) =>
            setCfg((p) => ({
              ...p,
              classVideo: { ...p.classVideo, highlights },
            }))
          }
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <Field id="ed-vid-nt" label="Tiêu đề thẻ ghi chú">
            <Input
              id="ed-vid-nt"
              value={cfg.classVideo.noteTitle}
              onChange={(e) =>
                setCfg((p) => ({
                  ...p,
                  classVideo: { ...p.classVideo, noteTitle: e.target.value },
                }))
              }
            />
          </Field>
          <Field id="ed-vid-nx" label="Nội dung thẻ ghi chú">
            <Input
              id="ed-vid-nx"
              value={cfg.classVideo.noteText}
              onChange={(e) =>
                setCfg((p) => ({
                  ...p,
                  classVideo: { ...p.classVideo, noteText: e.target.value },
                }))
              }
            />
          </Field>
        </div>
        <VideoUploadField
          label="Video buổi học"
          url={cfg.classVideo.videoUrl}
          videoKey={cfg.classVideo.videoKey}
          hint="Nếu chưa tải video, mặc định hiển thị video mẫu của lớp."
          onChange={({ url, key }) =>
            setCfg((p) => ({
              ...p,
              classVideo: { ...p.classVideo, videoUrl: url, videoKey: key },
            }))
          }
        />
        <Field id="ed-vid-cap" label="Chú thích dưới video">
          <Input
            id="ed-vid-cap"
            value={cfg.classVideo.caption}
            onChange={(e) =>
              setCfg((p) => ({
                ...p,
                classVideo: { ...p.classVideo, caption: e.target.value },
              }))
            }
          />
        </Field>
      </SectionAccordion>

      {/* 9. Results */}
      <SectionAccordion
        title="9. Kết quả học viên"
        visible={cfg.visibility.results}
        onToggleVisible={(v) =>
          setCfg((p) => ({
            ...p,
            visibility: { ...p.visibility, results: v },
          }))
        }
      >
        <ImageUploadField
          label="Ảnh minh chứng kết quả học viên (Bảng kết quả)"
          url={cfg.results.proofImageUrl}
          imageKey={cfg.results.proofImageKey}
          onChange={({ url, key }) =>
            setCfg((p) => ({
              ...p,
              results: {
                ...p.results,
                proofImageUrl: url,
                proofImageKey: key,
              },
            }))
          }
        />
      </SectionAccordion>

      {/* 10. Feedback Wall */}
      <SectionAccordion
        title="10. Bảng Feedback (Cảm nhận học viên)"
        visible={cfg.visibility.feedback}
        onToggleVisible={(v) =>
          setCfg((p) => ({ ...p, visibility: { ...p.visibility, feedback: v } }))
        }
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <Field id="ed-fb-t1" label="Tiêu đề dòng 1">
            <Input
              id="ed-fb-t1"
              value={cfg.feedback.titleLine1}
              onChange={(e) =>
                setCfg((p) => ({
                  ...p,
                  feedback: { ...p.feedback, titleLine1: e.target.value },
                }))
              }
            />
          </Field>
          <Field id="ed-fb-hl" label="Tiêu đề highlight">
            <Input
              id="ed-fb-hl"
              value={cfg.feedback.titleHighlight}
              onChange={(e) =>
                setCfg((p) => ({
                  ...p,
                  feedback: { ...p.feedback, titleHighlight: e.target.value },
                }))
              }
            />
          </Field>
        </div>
        <Field id="ed-fb-desc" label="Mô tả section">
          <Input
            id="ed-fb-desc"
            value={cfg.feedback.description}
            onChange={(e) =>
              setCfg((p) => ({
                ...p,
                feedback: { ...p.feedback, description: e.target.value },
              }))
            }
          />
        </Field>
        <div className="flex items-center justify-between border-t pt-3">
          <span className="text-xs font-extrabold uppercase text-muted-foreground">
            Tờ note phản hồi ({cfg.feedback.items.length})
          </span>
          <Button
            type="button"
            size="sm"
            variant="secondary"
            onClick={() =>
              setCfg((p) => ({
                ...p,
                feedback: {
                  ...p.feedback,
                  items: [
                    ...p.feedback.items,
                    {
                      title: 'Học viên mới',
                      content: 'Nội dung phản hồi...',
                      badge: 'Đã chia sẻ',
                      tone: 'aqua',
                    },
                  ],
                },
              }))
            }
          >
            <Plus className="h-3.5 w-3.5" />
            Thêm note
          </Button>
        </div>
        {cfg.feedback.items.map((fb, idx) => (
          <div key={idx} className="grid gap-2 border bg-white p-3">
            <div className="grid grid-cols-[1fr_1fr_auto] items-center gap-2">
              <Input
                value={fb.title}
                placeholder="Người gửi"
                onChange={(e) =>
                  setCfg((p) => ({
                    ...p,
                    feedback: {
                      ...p.feedback,
                      items: p.feedback.items.map((f, k) =>
                        k === idx ? { ...f, title: e.target.value } : f,
                      ),
                    },
                  }))
                }
              />
              <Input
                value={fb.badge}
                placeholder="Nhãn nhỏ"
                onChange={(e) =>
                  setCfg((p) => ({
                    ...p,
                    feedback: {
                      ...p.feedback,
                      items: p.feedback.items.map((f, k) =>
                        k === idx ? { ...f, badge: e.target.value } : f,
                      ),
                    },
                  }))
                }
              />
              <Button
                type="button"
                size="icon"
                variant="ghost"
                onClick={() => {
                  if (fb.avatarKey) {
                    void tutorIntroService
                      .deleteImage(fb.avatarKey)
                      .catch(() => undefined);
                  }
                  if (fb.imageKey) {
                    void tutorIntroService
                      .deleteImage(fb.imageKey)
                      .catch(() => undefined);
                  }
                  setCfg((p) => ({
                    ...p,
                    feedback: {
                      ...p.feedback,
                      items: p.feedback.items.filter((_, k) => k !== idx),
                    },
                  }));
                }}
              >
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            </div>
            <Textarea
              rows={2}
              value={fb.content}
              placeholder="Nội dung phản hồi"
              onChange={(e) =>
                setCfg((p) => ({
                  ...p,
                  feedback: {
                    ...p.feedback,
                    items: p.feedback.items.map((f, k) =>
                      k === idx ? { ...f, content: e.target.value } : f,
                    ),
                  },
                }))
              }
            />
            <div className="grid gap-3 sm:grid-cols-2">
              <ImageUploadField
                label="Avatar học sinh (góc note)"
                url={fb.avatarUrl}
                imageKey={fb.avatarKey}
                hint="Nếu chưa tải ảnh, hiển thị chữ cái đầu."
                onChange={({ url, key }) =>
                  setCfg((p) => ({
                    ...p,
                    feedback: {
                      ...p.feedback,
                      items: p.feedback.items.map((f, k) =>
                        k === idx ? { ...f, avatarUrl: url, avatarKey: key } : f,
                      ),
                    },
                  }))
                }
              />
              <ImageUploadField
                label="Ảnh chụp phản hồi (tùy chọn)"
                url={fb.imageUrl}
                imageKey={fb.imageKey}
                onChange={({ url, key }) =>
                  setCfg((p) => ({
                    ...p,
                    feedback: {
                      ...p.feedback,
                      items: p.feedback.items.map((f, k) =>
                        k === idx ? { ...f, imageUrl: url, imageKey: key } : f,
                      ),
                    },
                  }))
                }
              />
            </div>
          </div>
        ))}
      </SectionAccordion>

      {/* 11. Feedback Screenshots */}
      <SectionAccordion
        title="11. Ảnh chụp màn hình Feedback"
        visible={cfg.visibility.feedbackScreenshots}
        onToggleVisible={(v) =>
          setCfg((p) => ({
            ...p,
            visibility: { ...p.visibility, feedbackScreenshots: v },
          }))
        }
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <Field id="ed-shot-t1" label="Tiêu đề dòng 1">
            <Input
              id="ed-shot-t1"
              value={cfg.feedbackScreenshots.titleLine1}
              onChange={(e) =>
                setCfg((p) => ({
                  ...p,
                  feedbackScreenshots: {
                    ...p.feedbackScreenshots,
                    titleLine1: e.target.value,
                  },
                }))
              }
            />
          </Field>
          <Field id="ed-shot-hl" label="Tiêu đề highlight">
            <Input
              id="ed-shot-hl"
              value={cfg.feedbackScreenshots.titleHighlight}
              onChange={(e) =>
                setCfg((p) => ({
                  ...p,
                  feedbackScreenshots: {
                    ...p.feedbackScreenshots,
                    titleHighlight: e.target.value,
                  },
                }))
              }
            />
          </Field>
        </div>
        <Field id="ed-shot-desc" label="Mô tả section">
          <Input
            id="ed-shot-desc"
            value={cfg.feedbackScreenshots.description}
            onChange={(e) =>
              setCfg((p) => ({
                ...p,
                feedbackScreenshots: {
                  ...p.feedbackScreenshots,
                  description: e.target.value,
                },
              }))
            }
          />
        </Field>
        <div className="flex items-center justify-between border-t pt-3">
          <span className="text-xs font-extrabold uppercase text-muted-foreground">
            Danh sách ảnh chụp ({cfg.feedbackScreenshots.items.length})
          </span>
          <Button
            type="button"
            size="sm"
            variant="secondary"
            onClick={() =>
              setCfg((p) => ({
                ...p,
                feedbackScreenshots: {
                  ...p.feedbackScreenshots,
                  items: [
                    ...p.feedbackScreenshots.items,
                    {
                      imageUrl: null,
                      imageKey: null,
                      caption: 'Phản hồi từ học viên...',
                      tag: 'Tin nhắn',
                    },
                  ],
                },
              }))
            }
          >
            <Plus className="h-3.5 w-3.5" />
            Thêm ảnh feedback
          </Button>
        </div>
        {cfg.feedbackScreenshots.items.map((shot, idx) => (
          <div key={idx} className="grid gap-2 border bg-white p-3">
            <div className="grid grid-cols-[1fr_1fr_auto] items-center gap-2">
              <Input
                value={shot.tag ?? ''}
                placeholder="Nhãn nhỏ (VD: HSK 3 · Zalo)"
                onChange={(e) =>
                  setCfg((p) => ({
                    ...p,
                    feedbackScreenshots: {
                      ...p.feedbackScreenshots,
                      items: p.feedbackScreenshots.items.map((s, k) =>
                        k === idx ? { ...s, tag: e.target.value } : s,
                      ),
                    },
                  }))
                }
              />
              <Input
                value={shot.caption}
                placeholder="Mô tả ảnh chụp"
                onChange={(e) =>
                  setCfg((p) => ({
                    ...p,
                    feedbackScreenshots: {
                      ...p.feedbackScreenshots,
                      items: p.feedbackScreenshots.items.map((s, k) =>
                        k === idx ? { ...s, caption: e.target.value } : s,
                      ),
                    },
                  }))
                }
              />
              <Button
                type="button"
                size="icon"
                variant="ghost"
                onClick={() => {
                  if (shot.imageKey) {
                    void tutorIntroService
                      .deleteImage(shot.imageKey)
                      .catch(() => undefined);
                  }
                  setCfg((p) => ({
                    ...p,
                    feedbackScreenshots: {
                      ...p.feedbackScreenshots,
                      items: p.feedbackScreenshots.items.filter(
                        (_, k) => k !== idx,
                      ),
                    },
                  }));
                }}
              >
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            </div>
            <ImageUploadField
              label="Ảnh chụp màn hình feedback"
              url={shot.imageUrl}
              imageKey={shot.imageKey}
              hint="Nếu chưa tải ảnh, hiển thị khung tin nhắn mẫu."
              onChange={({ url, key }) =>
                setCfg((p) => ({
                  ...p,
                  feedbackScreenshots: {
                    ...p.feedbackScreenshots,
                    items: p.feedbackScreenshots.items.map((s, k) =>
                      k === idx ? { ...s, imageUrl: url, imageKey: key } : s,
                    ),
                  },
                }))
              }
            />
          </div>
        ))}
      </SectionAccordion>

      {/* 12. Weekly Schedule */}
      <SectionAccordion
        title="12. Lịch học trong tuần (T2–CN)"
        visible={cfg.visibility.schedule}
        onToggleVisible={(v) =>
          setCfg((p) => ({ ...p, visibility: { ...p.visibility, schedule: v } }))
        }
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <Field id="ed-sch-title" label="Tiêu đề lịch">
            <Input
              id="ed-sch-title"
              value={cfg.schedule.plannerTitle}
              onChange={(e) =>
                setCfg((p) => ({
                  ...p,
                  schedule: { ...p.schedule, plannerTitle: e.target.value },
                }))
              }
            />
          </Field>
          <Field id="ed-sch-range" label="Khoảng ngày">
            <Input
              id="ed-sch-range"
              value={cfg.schedule.dateRange}
              onChange={(e) =>
                setCfg((p) => ({
                  ...p,
                  schedule: { ...p.schedule, dateRange: e.target.value },
                }))
              }
            />
          </Field>
        </div>
        <div className="grid gap-3">
          {cfg.schedule.days.map((day, dIdx) => (
            <div key={dIdx} className="grid gap-2 border bg-white p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <strong>{day.dayLabel}</strong>
                  <Input
                    className="w-24"
                    value={day.dateLabel}
                    onChange={(e) =>
                      setCfg((p) => ({
                        ...p,
                        schedule: {
                          ...p.schedule,
                          days: p.schedule.days.map((d, k) =>
                            k === dIdx ? { ...d, dateLabel: e.target.value } : d,
                          ),
                        },
                      }))
                    }
                  />
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  onClick={() =>
                    setCfg((p) => ({
                      ...p,
                      schedule: {
                        ...p.schedule,
                        days: p.schedule.days.map((d, k) =>
                          k === dIdx
                            ? {
                                ...d,
                                slots: [
                                  ...d.slots,
                                  {
                                    time: '19:00–20:30',
                                    label: 'Lớp mới',
                                    tone: 'a',
                                  },
                                ],
                              }
                            : d,
                        ),
                      },
                    }))
                  }
                >
                  <Plus className="h-3.5 w-3.5" />
                  Thêm ca
                </Button>
              </div>
              {day.slots.map((slot, sIdx) => (
                <div
                  key={sIdx}
                  className="grid grid-cols-[1fr_1fr_auto] items-center gap-2"
                >
                  <Input
                    value={slot.time}
                    placeholder="Giờ học"
                    onChange={(e) =>
                      setCfg((p) => ({
                        ...p,
                        schedule: {
                          ...p.schedule,
                          days: p.schedule.days.map((d, k) =>
                            k === dIdx
                              ? {
                                  ...d,
                                  slots: d.slots.map((sl, j) =>
                                    j === sIdx
                                      ? { ...sl, time: e.target.value }
                                      : sl,
                                  ),
                                }
                              : d,
                          ),
                        },
                      }))
                    }
                  />
                  <Input
                    value={slot.label}
                    placeholder="Tên lớp"
                    onChange={(e) =>
                      setCfg((p) => ({
                        ...p,
                        schedule: {
                          ...p.schedule,
                          days: p.schedule.days.map((d, k) =>
                            k === dIdx
                              ? {
                                  ...d,
                                  slots: d.slots.map((sl, j) =>
                                    j === sIdx
                                      ? { ...sl, label: e.target.value }
                                      : sl,
                                  ),
                                }
                              : d,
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
                        schedule: {
                          ...p.schedule,
                          days: p.schedule.days.map((d, k) =>
                            k === dIdx
                              ? {
                                  ...d,
                                  slots: d.slots.filter((_, j) => j !== sIdx),
                                }
                              : d,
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
          ))}
        </div>
      </SectionAccordion>

      {/* 13. Tuition */}
      <SectionAccordion
        title="13. Học phí & Thông tin lớp học"
        visible={cfg.visibility.tuition}
        onToggleVisible={(v) =>
          setCfg((p) => ({ ...p, visibility: { ...p.visibility, tuition: v } }))
        }
      >
        <div className="flex items-center justify-between">
          <span className="text-xs font-extrabold uppercase text-muted-foreground">
            Bảng thông tin lớp ({cfg.tuition.rows.length})
          </span>
          <Button
            type="button"
            size="sm"
            variant="secondary"
            onClick={() =>
              setCfg((p) => ({
                ...p,
                tuition: {
                  ...p.tuition,
                  rows: [
                    ...p.tuition.rows,
                    { label: 'Mục mới', value: 'Chi tiết...' },
                  ],
                },
              }))
            }
          >
            <Plus className="h-3.5 w-3.5" />
            Thêm dòng
          </Button>
        </div>
        {cfg.tuition.rows.map((row, idx) => (
          <div
            key={idx}
            className="grid grid-cols-[130px_1fr_auto] items-center gap-2"
          >
            <Input
              value={row.label}
              onChange={(e) =>
                setCfg((p) => ({
                  ...p,
                  tuition: {
                    ...p.tuition,
                    rows: p.tuition.rows.map((r, k) =>
                      k === idx ? { ...r, label: e.target.value } : r,
                    ),
                  },
                }))
              }
            />
            <Input
              value={row.value}
              onChange={(e) =>
                setCfg((p) => ({
                  ...p,
                  tuition: {
                    ...p.tuition,
                    rows: p.tuition.rows.map((r, k) =>
                      k === idx ? { ...r, value: e.target.value } : r,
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
                  tuition: {
                    ...p.tuition,
                    rows: p.tuition.rows.filter((_, k) => k !== idx),
                  },
                }))
              }
            >
              <Trash2 className="h-4 w-4 text-destructive" />
            </Button>
          </div>
        ))}
        <div className="grid gap-3 border-t pt-3 sm:grid-cols-2">
          <Field id="ed-tuit-t" label="Tiêu đề phiếu tư vấn">
            <Input
              id="ed-tuit-t"
              value={cfg.tuition.ticketTitle}
              onChange={(e) =>
                setCfg((p) => ({
                  ...p,
                  tuition: { ...p.tuition, ticketTitle: e.target.value },
                }))
              }
            />
          </Field>
          <Field id="ed-tuit-cta" label="Nút phiếu tư vấn">
            <Input
              id="ed-tuit-cta"
              value={cfg.tuition.ticketCtaLabel}
              onChange={(e) =>
                setCfg((p) => ({
                  ...p,
                  tuition: { ...p.tuition, ticketCtaLabel: e.target.value },
                }))
              }
            />
          </Field>
        </div>
      </SectionAccordion>

      {/* 14. FAQ */}
      <SectionAccordion
        title="14. Hỏi đáp (FAQ)"
        visible={cfg.visibility.faq}
        onToggleVisible={(v) =>
          setCfg((p) => ({ ...p, visibility: { ...p.visibility, faq: v } }))
        }
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <Field id="ed-faq-t" label="Tiêu đề">
            <Input
              id="ed-faq-t"
              value={cfg.faq.title}
              onChange={(e) =>
                setCfg((p) => ({
                  ...p,
                  faq: { ...p.faq, title: e.target.value },
                }))
              }
            />
          </Field>
          <Field id="ed-faq-d" label="Mô tả">
            <Input
              id="ed-faq-d"
              value={cfg.faq.description}
              onChange={(e) =>
                setCfg((p) => ({
                  ...p,
                  faq: { ...p.faq, description: e.target.value },
                }))
              }
            />
          </Field>
        </div>
        <div className="flex items-center justify-between border-t pt-3">
          <span className="text-xs font-extrabold uppercase text-muted-foreground">
            Câu hỏi thường gặp ({cfg.faq.items.length})
          </span>
          <Button
            type="button"
            size="sm"
            variant="secondary"
            onClick={() =>
              setCfg((p) => ({
                ...p,
                faq: {
                  ...p.faq,
                  items: [
                    ...p.faq.items,
                    { question: 'Câu hỏi mới?', answer: 'Câu trả lời...' },
                  ],
                },
              }))
            }
          >
            <Plus className="h-3.5 w-3.5" />
            Thêm câu hỏi
          </Button>
        </div>
        {cfg.faq.items.map((item, idx) => (
          <div key={idx} className="grid gap-2 border bg-white p-3">
            <div className="flex items-center gap-2">
              <Input
                value={item.question}
                placeholder="Câu hỏi"
                onChange={(e) =>
                  setCfg((p) => ({
                    ...p,
                    faq: {
                      ...p.faq,
                      items: p.faq.items.map((q, k) =>
                        k === idx ? { ...q, question: e.target.value } : q,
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
                    faq: {
                      ...p.faq,
                      items: p.faq.items.filter((_, k) => k !== idx),
                    },
                  }))
                }
              >
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            </div>
            <Textarea
              rows={2}
              value={item.answer}
              placeholder="Câu trả lời"
              onChange={(e) =>
                setCfg((p) => ({
                  ...p,
                  faq: {
                    ...p.faq,
                    items: p.faq.items.map((q, k) =>
                      k === idx ? { ...q, answer: e.target.value } : q,
                    ),
                  },
                }))
              }
            />
          </div>
        ))}
      </SectionAccordion>

      {/* 15. Contact & Footer */}
      <SectionAccordion
        title="15. Form liên hệ & Chân trang (Footer)"
        visible={cfg.visibility.contact}
        onToggleVisible={(v) =>
          setCfg((p) => ({ ...p, visibility: { ...p.visibility, contact: v } }))
        }
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <Field id="ed-con-t" label="Tiêu đề form">
            <Input
              id="ed-con-t"
              value={cfg.contact.formTitle}
              onChange={(e) =>
                setCfg((p) => ({
                  ...p,
                  contact: { ...p.contact, formTitle: e.target.value },
                }))
              }
            />
          </Field>
          <Field id="ed-con-greet" label="Lời chào đầu tin nhắn">
            <Input
              id="ed-con-greet"
              value={cfg.contact.greetingPrefix}
              onChange={(e) =>
                setCfg((p) => ({
                  ...p,
                  contact: { ...p.contact, greetingPrefix: e.target.value },
                }))
              }
            />
          </Field>
        </div>
        <StringListEditor
          label="Lựa chọn môn học trong form"
          items={cfg.contact.subjectOptions}
          addLabel="Thêm môn"
          onChange={(subjectOptions) =>
            setCfg((p) => ({ ...p, contact: { ...p.contact, subjectOptions } }))
          }
        />
        <StringListEditor
          label="Lựa chọn mục tiêu trong form"
          items={cfg.contact.targetOptions}
          addLabel="Thêm mục tiêu"
          onChange={(targetOptions) =>
            setCfg((p) => ({ ...p, contact: { ...p.contact, targetOptions } }))
          }
        />
        <div className="grid gap-3 border-t pt-3">
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-extrabold uppercase">
            <input
              type="checkbox"
              className="h-4 w-4 accent-[#e88ec6]"
              checked={cfg.footer.showContactCard}
              onChange={(e) =>
                setCfg((p) => ({
                  ...p,
                  footer: { ...p.footer, showContactCard: e.target.checked },
                }))
              }
            />
            <span>Hiển thị thẻ thông tin cá nhân & mạng xã hội ở Footer</span>
          </label>
          <div className="grid gap-3 sm:grid-cols-3">
            <Field id="ed-foot-kicker" label="Nhãn nhỏ (Kicker)">
              <Input
                id="ed-foot-kicker"
                value={cfg.footer.kicker}
                onChange={(e) =>
                  setCfg((p) => ({
                    ...p,
                    footer: { ...p.footer, kicker: e.target.value },
                  }))
                }
              />
            </Field>
            <Field id="ed-foot-author" label="Tên hiển thị ở Footer">
              <Input
                id="ed-foot-author"
                value={cfg.footer.authorName}
                onChange={(e) =>
                  setCfg((p) => ({
                    ...p,
                    footer: { ...p.footer, authorName: e.target.value },
                  }))
                }
              />
            </Field>
            <Field id="ed-foot-sub" label="Mô tả ngắn dưới tên">
              <Input
                id="ed-foot-sub"
                value={cfg.footer.authorSubtitle}
                onChange={(e) =>
                  setCfg((p) => ({
                    ...p,
                    footer: { ...p.footer, authorSubtitle: e.target.value },
                  }))
                }
              />
            </Field>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field id="ed-foot-phone" label="Số điện thoại công khai">
              <Input
                id="ed-foot-phone"
                value={cfg.footer.phone}
                placeholder="0900 000 000"
                onChange={(e) =>
                  setCfg((p) => ({
                    ...p,
                    footer: { ...p.footer, phone: e.target.value },
                  }))
                }
              />
            </Field>
            <Field id="ed-foot-email" label="Email công khai">
              <Input
                id="ed-foot-email"
                value={cfg.footer.email}
                placeholder="tutor@gmail.com"
                onChange={(e) =>
                  setCfg((p) => ({
                    ...p,
                    footer: { ...p.footer, email: e.target.value },
                  }))
                }
              />
            </Field>
          </div>

          <div className="grid gap-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold uppercase text-muted-foreground">
                Mạng xã hội ({cfg.footer.socials.length})
              </span>
              <Button
                type="button"
                size="sm"
                variant="secondary"
                onClick={() =>
                  setCfg((p) => ({
                    ...p,
                    footer: {
                      ...p.footer,
                      socials: [
                        ...p.footer.socials,
                        {
                          platform: 'facebook',
                          label: 'Facebook',
                          url: 'https://facebook.com',
                          handle: 'Facebook cá nhân',
                        },
                      ],
                    },
                  }))
                }
              >
                <Plus className="h-3.5 w-3.5" />
                Thêm mạng xã hội
              </Button>
            </div>
            {cfg.footer.socials.map((soc, idx) => (
              <div
                key={idx}
                className="grid gap-2 border bg-white p-2.5 sm:grid-cols-[120px_110px_1fr_1fr_auto]"
              >
                <select
                  value={soc.platform}
                  onChange={(e) => {
                    const platform = e.target.value as TutorSocialPlatform;
                    const opt = SOCIAL_PLATFORM_OPTIONS.find(
                      (o) => o.value === platform,
                    );
                    setCfg((p) => ({
                      ...p,
                      footer: {
                        ...p.footer,
                        socials: p.footer.socials.map((s, k) =>
                          k === idx
                            ? { ...s, platform, label: opt?.label ?? s.label }
                            : s,
                        ),
                      },
                    }));
                  }}
                  className="h-10 border-2 bg-card px-2 text-xs font-bold"
                >
                  {SOCIAL_PLATFORM_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <Input
                  value={soc.label}
                  placeholder="Nhãn"
                  onChange={(e) =>
                    setCfg((p) => ({
                      ...p,
                      footer: {
                        ...p.footer,
                        socials: p.footer.socials.map((s, k) =>
                          k === idx ? { ...s, label: e.target.value } : s,
                        ),
                      },
                    }))
                  }
                />
                <Input
                  value={soc.handle ?? ''}
                  placeholder="Tên hiển thị (@...)"
                  onChange={(e) =>
                    setCfg((p) => ({
                      ...p,
                      footer: {
                        ...p.footer,
                        socials: p.footer.socials.map((s, k) =>
                          k === idx ? { ...s, handle: e.target.value } : s,
                        ),
                      },
                    }))
                  }
                />
                <Input
                  value={soc.url}
                  placeholder="https://..."
                  onChange={(e) =>
                    setCfg((p) => ({
                      ...p,
                      footer: {
                        ...p.footer,
                        socials: p.footer.socials.map((s, k) =>
                          k === idx ? { ...s, url: e.target.value } : s,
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
                      footer: {
                        ...p.footer,
                        socials: p.footer.socials.filter((_, k) => k !== idx),
                      },
                    }))
                  }
                >
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
            ))}
          </div>
        </div>
        <div className="grid gap-3 border-t pt-3 sm:grid-cols-2">
          <Field id="ed-foot-sum" label="Dòng tóm tắt Footer">
            <Input
              id="ed-foot-sum"
              value={cfg.footer.summary}
              onChange={(e) =>
                setCfg((p) => ({
                  ...p,
                  footer: { ...p.footer, summary: e.target.value },
                }))
              }
            />
          </Field>
          <Field id="ed-foot-top" label="Nút lên đầu trang">
            <Input
              id="ed-foot-top"
              value={cfg.footer.backToTopLabel}
              onChange={(e) =>
                setCfg((p) => ({
                  ...p,
                  footer: { ...p.footer, backToTopLabel: e.target.value },
                }))
              }
            />
          </Field>
        </div>
      </SectionAccordion>
    </>
  );
}
