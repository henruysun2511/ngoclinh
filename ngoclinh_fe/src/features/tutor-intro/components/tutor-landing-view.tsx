'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, MotionConfig } from 'framer-motion';
import { Globe, Mail, Phone } from 'lucide-react';
import {
  DEFAULT_TUTOR_LANDING,
  mergeTutorLandingConfig,
  type TutorLandingConfig,
  type TutorLessonFlowItem,
  type TutorSocialPlatform,
} from '@/constants/tutor-info.constant';
import { tutorContactsService } from '@/features/tutor-contacts/services/tutor-contacts.service';
import { TutorChineseNotebook } from './tutor-chinese-notebook';
import './tutor-landing.css';

function LessonMockupFrame({
  item,
  index,
}: {
  item: TutorLessonFlowItem;
  index: number;
}) {
  if (item.imageUrl) {
    return (
      <div className="flow-shot">
        <img src={item.imageUrl} alt={item.title} />
      </div>
    );
  }

  const kind =
    item.sampleKind ??
    (['review', 'new_word', 'practice', 'summary'] as const)[index % 4];

  return (
    <div className="flow-shot" aria-hidden="true">
      <div className="flow-shot-head">{item.title}</div>
      <div className="flow-shot-body">
        <div className="flow-shot-board">
          {kind === 'review' && (
            <div className="flow-shot-rows">
              <div className="flow-shot-pill y">你好 · nǐ hǎo</div>
              <div className="flow-shot-pill a">学习 · xuéxí</div>
              <div className="flow-shot-pill p">喜欢 · xǐhuan</div>
            </div>
          )}
          {kind === 'new_word' && (
            <div className="flow-shot-hanzi">
              <b lang="zh">汉语</b>
              <span>hànyǔ · tiếng Trung</span>
            </div>
          )}
          {kind === 'practice' && (
            <div className="flow-shot-rows">
              <div className="flow-shot-pill w">我喜欢学习汉语。</div>
              <div className="flow-shot-pill a">A. Học tập</div>
              <div className="flow-shot-pill p">B. Du lịch</div>
            </div>
          )}
          {kind === 'summary' && (
            <div className="flow-shot-rows">
              <div className="flow-shot-pill a">✓ Đã học: 3 từ mới</div>
              <div className="flow-shot-pill y">✓ Cần luyện: thanh điệu</div>
              <div className="flow-shot-pill p">Bài về nhà: tập viết</div>
            </div>
          )}
          <span className="flow-shot-badge">ẢNH MẪU</span>
        </div>

        <div className="flow-shot-cams">
          <div className="flow-shot-cam">
            <svg viewBox="0 0 24 24" fill="#d97fb5">
              <circle cx="12" cy="8" r="4" />
              <path d="M5 20c0-3.8 3.1-6.5 7-6.5s7 2.7 7 6.5Z" />
            </svg>
            <span>Cô Linh</span>
          </div>
          <div className="flow-shot-cam">
            <svg viewBox="0 0 24 24" fill="#7fd7db">
              <circle cx="12" cy="8" r="4" />
              <path d="M5 20c0-3.8 3.1-6.5 7-6.5s7 2.7 7 6.5Z" />
            </svg>
            <span>Học viên</span>
          </div>
        </div>
      </div>
    </div>
  );
}

const SPRING_TRANSITION = {
  type: 'spring' as const,
  stiffness: 220,
  damping: 16,
  mass: 1,
};

function SocialBrandIcon({ platform }: { platform: TutorSocialPlatform }) {
  switch (platform) {
    case 'facebook':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.9.3-1.5 1.6-1.5H16.8V4.9c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3V11H7.5v3h2.6v8h3.4Z" />
        </svg>
      );
    case 'zalo':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v10a2.5 2.5 0 0 1-2.5 2.5H9l-4.5 3v-3.2A2.5 2.5 0 0 1 4 15.5v-10Z" />
          <path d="M8 8.5h5.5L8 13.5h5.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'tiktok':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M16.6 5.8A4.3 4.3 0 0 1 15.5 3h-3.1v12.4a2.6 2.6 0 1 1-2.6-2.6c.3 0 .6 0 .8.1V9.7a5.7 5.7 0 0 0-.8-.1 5.7 5.7 0 1 0 5.7 5.7V9.1a7.4 7.4 0 0 0 4.3 1.4V7.4a4.3 4.3 0 0 1-3.2-1.6Z" />
        </svg>
      );
    case 'youtube':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M21.6 7.2a2.8 2.8 0 0 0-2-2C17.9 4.7 12 4.7 12 4.7s-5.9 0-7.6.5a2.8 2.8 0 0 0-2 2C2 8.9 2 12 2 12s0 3.1.4 4.8a2.8 2.8 0 0 0 2 2c1.7.5 7.6.5 7.6.5s5.9 0 7.6-.5a2.8 2.8 0 0 0 2-2c.4-1.7.4-4.8.4-4.8s0-3.1-.4-4.8ZM10 15.2V8.8l5.5 3.2-5.5 3.2Z" />
        </svg>
      );
    case 'instagram':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'linkedin':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M6.5 8.5a1.8 1.8 0 1 1 0-3.6 1.8 1.8 0 0 1 0 3.6ZM5 10h3v9H5v-9Zm5.5 0h2.9v1.3h.1c.4-.8 1.5-1.6 3.1-1.6 3.3 0 3.9 2.1 3.9 4.9V19h-3v-3.9c0-1 0-2.2-1.4-2.2s-1.6 1.1-1.6 2.1V19h-3v-9Z" />
        </svg>
      );
    case 'github':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 2a10 10 0 0 0-3.2 19.5c.5.1.7-.2.7-.5v-1.8c-2.8.6-3.4-1.2-3.4-1.2-.4-1.1-1.1-1.4-1.1-1.4-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.5 2.4 1.1 3 .8.1-.6.3-1.1.6-1.3-2.2-.3-4.6-1.1-4.6-5a3.9 3.9 0 0 1 1-2.7 3.6 3.6 0 0 1 .1-2.7s.8-.3 2.8 1a9.5 9.5 0 0 1 5 0c2-1.3 2.8-1 2.8-1a3.6 3.6 0 0 1 .1 2.7 3.9 3.9 0 0 1 1 2.7c0 3.9-2.4 4.7-4.6 5 .4.3.7.9.7 1.9V21c0 .3.2.6.7.5A10 10 0 0 0 12 2Z" />
        </svg>
      );
    case 'threads':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M16.5 12c0 2.8-1.9 4.5-4.5 4.5-2.7 0-4.5-1.8-4.5-4.5S9.3 7.5 12 7.5c2 0 3.5 1 4 2.7.5 1.8-.3 4.8-2.8 4.8-1.5 0-2.4-1-2.4-2.5 0-1.4 1-2.5 2.3-2.5 1.2 0 2 .8 2 2" strokeLinecap="round" />
          <circle cx="12" cy="12" r="9" />
        </svg>
      );
    default:
      return <Globe aria-hidden="true" />;
  }
}

const DEFAULT_CAT_MASCOT_URL = '/images/landing/ngoclinh-cat-default.jpg';
const DEFAULT_FEEDBACK_AVATARS = [
  '/images/landing/student-avatar-1.jpg',
  '/images/landing/student-avatar-2.jpg',
  '/images/landing/student-avatar-3.jpg',
];
const DEFAULT_FEEDBACK_SHOTS: Array<string | null> = [
  '/images/landing/feedback-shot-1.webp',
  '/images/landing/feedback-shot-2.jpg',
  null,
];

export function TutorLandingView({
  rawConfig,
  slug,
  preview = false,
}: {
  rawConfig?: Partial<TutorLandingConfig> | Record<string, unknown> | null;
  slug?: string;
  preview?: boolean;
}) {
  const cfg = mergeTutorLandingConfig(rawConfig ?? DEFAULT_TUTOR_LANDING);
  const { visibility } = cfg;

  const [menuOpen, setMenuOpen] = useState(false);
  const [scrollPercent, setScrollPercent] = useState(0);
  const [activeHref, setActiveHref] = useState('');

  const hskLevels = cfg.hsk.levels.length
    ? cfg.hsk.levels
    : DEFAULT_TUTOR_LANDING.hsk.levels;
  const [selectedHskIdx, setSelectedHskIdx] = useState(0);
  const [hskAnswerIdx, setHskAnswerIdx] = useState<number | null>(null);

  const [expandedResources, setExpandedResources] = useState<
    Record<number, boolean>
  >({});
  const [lightboxShot, setLightboxShot] = useState<{
    url: string;
    caption: string;
  } | null>(null);

  // Contact form state
  const [contactName, setContactName] = useState('');
  const [contactInfo, setContactInfo] = useState('');
  const [contactSubject, setContactSubject] = useState(
    cfg.contact.subjectOptions[0] ?? 'Tiếng Trung / HSK',
  );
  const [contactTarget, setContactTarget] = useState('');
  const [contactNote, setContactNote] = useState('');
  const [sendingContact, setSendingContact] = useState(false);
  const [contactSent, setContactSent] = useState(false);
  const [generatedNotice, setGeneratedNotice] = useState<string | null>(null);
  const [copyBtnLabel, setCopyBtnLabel] = useState('Sao chép lời nhắn');

  const nameInputRef = useRef<HTMLInputElement>(null);

  const activeLevel = hskLevels[selectedHskIdx % hskLevels.length];
  const showTargetField =
    contactSubject === (cfg.contact.subjectOptions[0] ?? 'Tiếng Trung / HSK');

  useEffect(() => {
    if (preview) return;
    function updateScroll() {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setScrollPercent(max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0);
      for (const link of cfg.brand.navLinks) {
        const el = document.querySelector(link.href);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top < 140 && rect.bottom > 140) {
          setActiveHref(link.href);
          break;
        }
      }
    }
    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('resize', updateScroll);
    updateScroll();
    return () => {
      window.removeEventListener('scroll', updateScroll);
      window.removeEventListener('resize', updateScroll);
    };
  }, [cfg.brand.navLinks, preview]);

  function scrollToContact(subjectVal: string, targetVal = '') {
    setContactSubject(subjectVal);
    if (subjectVal === (cfg.contact.subjectOptions[0] ?? 'Tiếng Trung / HSK')) {
      setContactTarget(targetVal);
    } else {
      setContactTarget('');
    }
    const contactEl = document.getElementById('contact');
    if (contactEl) {
      contactEl.scrollIntoView({ behavior: 'smooth' });
    }
    nameInputRef.current?.focus({ preventScroll: true });
  }

  async function handleContactSubmit(e: React.FormEvent) {
    e.preventDefault();
    const n = contactName.trim();
    const c = contactInfo.trim();
    if (!n || !c) {
      setContactSent(false);
      setGeneratedNotice('Vui lòng điền tên và thông tin liên hệ.');
      return;
    }
    const lines = [
      cfg.contact.greetingPrefix,
      `Tên: ${n}`,
      `Liên hệ: ${c}`,
      `Môn học: ${contactSubject}`,
    ];
    if (showTargetField) {
      lines.push(`Mục tiêu: ${contactTarget || 'Chưa xác định'}`);
    }
    lines.push(
      `Mong muốn: ${contactNote.trim() || 'Được tư vấn lộ trình phù hợp.'}`,
    );

    if (preview) {
      setContactSent(true);
      setGeneratedNotice(lines.join('\n'));
      setCopyBtnLabel('Sao chép lời nhắn');
      return;
    }

    setSendingContact(true);
    try {
      await tutorContactsService.submitPublic({
        slug,
        sender_name: n,
        contact_info: c,
        subject: contactSubject,
        target: showTargetField ? contactTarget : '',
        note: contactNote.trim(),
      });
      setContactSent(true);
      setGeneratedNotice(
        '✓ Đã gửi thông tin tư vấn thành công! Cô sẽ liên hệ lại với bạn sớm nhất.',
      );
      setContactName('');
      setContactInfo('');
      setContactNote('');
    } catch {
      setContactSent(false);
      setGeneratedNotice(
        `Không thể gửi trực tiếp lúc này, bạn hãy sao chép lời nhắn sau để gửi cho cô:\n\n${lines.join('\n')}`,
      );
      setCopyBtnLabel('Sao chép lời nhắn');
    } finally {
      setSendingContact(false);
    }
  }

  async function handleCopyNotice() {
    if (!generatedNotice) return;
    try {
      await navigator.clipboard.writeText(generatedNotice);
      setCopyBtnLabel('Đã sao chép ✓');
    } catch {
      setCopyBtnLabel('Hãy chọn và sao chép nội dung bên trên');
    }
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="tutor-landing-v13" id="top">
      {!preview && (
        <a className="skip" href="#main">
          Đến nội dung chính
        </a>
      )}

      {/* Header */}
      <header className="nav">
        <div className="wrap nav-inner">
          <a className="brand" href="#top">
            <span className="brand-icon" lang="zh">
              {cfg.brand.iconChar}
            </span>
            <span>
              <strong>
                {cfg.brand.name}
                <b>.</b>
              </strong>
              <small>{cfg.brand.tagline}</small>
            </span>
          </a>

          <nav
            className={`nav-links ${menuOpen ? 'open' : ''}`}
            id="nav-links"
            aria-label="Điều hướng"
          >
            {cfg.brand.navLinks.map((link) => (
              <a
                key={`${link.href}-${link.label}`}
                href={link.href}
                className={activeHref === link.href ? 'active' : ''}
                onClick={() => setMenuOpen(false)}
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="nav-actions">
            <a className="btn" href="#contact">
              {cfg.brand.ctaLabel}
            </a>
            <button
              type="button"
              className="btn alt menu"
              aria-controls="nav-links"
              aria-expanded={menuOpen}
              aria-label={menuOpen ? 'Đóng menu' : 'Mở menu'}
              onClick={() => setMenuOpen((o) => !o)}
            >
              {menuOpen ? '×' : '☰'}
            </button>
          </div>
        </div>
        <div
          className="progress"
          aria-hidden="true"
          style={{ width: `${scrollPercent}%` }}
        />
      </header>

      <main id="main">
        {/* Hero */}
        <section className="hero">
          <div className="wrap hero-grid">
            <motion.div
              className="hero-copy"
              initial={{ opacity: 0, x: -48, y: 24, scale: 0.96 }}
              animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
              transition={SPRING_TRANSITION}
            >
              <div className="eyebrow" data-han="学">
                {cfg.hero.eyebrow}
              </div>
              <h1>
                {cfg.hero.titleLine1}
                <br />
                <span className="whitespace-nowrap">
                  {cfg.hero.titleLine2Prefix}
                  <span className="highlight">{cfg.hero.titleHighlight}</span>
                </span>
              </h1>
              <span className="hero-sub">{cfg.hero.subHand}</span>
              <p>{cfg.hero.description}</p>
              {cfg.hero.facts.length > 0 && (
                <ul className="hero-facts">
                  {cfg.hero.facts.map((fact, idx) => (
                    <li key={`${fact}-${idx}`}>{fact}</li>
                  ))}
                </ul>
              )}
              <div className="actions">
                <a className="btn" href="#hsk">
                  {cfg.hero.primaryCtaLabel}
                </a>
                <a className="btn alt" href="#contact">
                  {cfg.hero.secondaryCtaLabel}
                </a>
              </div>
            </motion.div>

            <motion.div
              className="art"
              initial={{ opacity: 0, x: 56, y: 32, scale: 0.88, rotate: 4 }}
              animate={{ opacity: 1, x: 0, y: 0, scale: 1, rotate: 0 }}
              transition={{ ...SPRING_TRANSITION, delay: 0.08 }}
            >
              <TutorChineseNotebook notebook={cfg.notebook} />
              <div className="sticky">{cfg.hero.stickyNote}</div>
              <figure className="cat">
                <i className="tape" />
                <img
                  src={cfg.hero.mascotUrl || DEFAULT_CAT_MASCOT_URL}
                  alt={cfg.hero.mascotCaption.replace(/\n/g, ' ')}
                />
                <figcaption>{cfg.hero.mascotCaption}</figcaption>
              </figure>
              <div className="art-caption">{cfg.hero.artCaption}</div>
            </motion.div>
          </div>
        </section>

        {/* Ribbon */}
        {visibility.ribbon && cfg.ribbonItems.length > 0 && (
          <div className="ribbon">
            <div className="ribbon-track">
              <ul>
                {cfg.ribbonItems.map((item, idx) => (
                  <li key={`r1-${idx}`}>{item}</li>
                ))}
              </ul>
              <ul aria-hidden="true">
                {cfg.ribbonItems.map((item, idx) => (
                  <li key={`r2-${idx}`}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* About */}
        {visibility.about && (
          <section className="section" id="about">
            <div className="wrap two-col">
              <motion.div
                className="profile-stage"
                initial={{ opacity: 0, x: -48, y: 24, rotate: -3 }}
                whileInView={{ opacity: 1, x: 0, y: 0, rotate: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={SPRING_TRANSITION}
              >
                <div className="profile">
                  <div className="profile-top">
                    <div
                      className="portrait"
                      aria-label={`Ảnh đại diện ${cfg.about.fullName}`}
                    >
                      <img
                        src={cfg.about.avatarUrl || DEFAULT_CAT_MASCOT_URL}
                        alt={cfg.about.fullName}
                      />
                    </div>
                    <div>
                      <h3>{cfg.about.fullName}</h3>
                      <p>{cfg.about.roleSubtitle}</p>
                      <div className="hand">{cfg.about.greeting}</div>
                    </div>
                  </div>
                  {cfg.about.profileRows.map((row, idx) => (
                    <div className="profile-row" key={`${row.label}-${idx}`}>
                      <span>{row.label}</span>
                      <b>{row.value}</b>
                    </div>
                  ))}
                  {cfg.about.quote && (
                    <div className="profile-quote">{cfg.about.quote}</div>
                  )}
                </div>
              </motion.div>

              <motion.div
                className="copy"
                initial={{ opacity: 0, x: 48, y: 24 }}
                whileInView={{ opacity: 1, x: 0, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={SPRING_TRANSITION}
              >
                <div className="eyebrow" data-han="师">
                  {cfg.about.eyebrow}
                </div>
                <h2>
                  {cfg.about.titleLine1}
                  <br />
                  <span className="highlight">{cfg.about.titleHighlight}</span>
                </h2>
                <p>{cfg.about.description}</p>
                <ul className="checks">
                  {cfg.about.checks.map((item, idx) => (
                    <li key={`${item}-${idx}`}>
                      <span className="mini-check">✓</span> {item}
                    </li>
                  ))}
                </ul>
                {cfg.about.noteSmall && (
                  <p className="note-small">{cfg.about.noteSmall}</p>
                )}
              </motion.div>
            </div>
          </section>
        )}

        {/* Subjects */}
        {visibility.subjects && (
          <section className="section course-section" id="subjects">
            <motion.div
              className="wrap"
              initial={{ opacity: 0, y: 40, scale: 0.97 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.12 }}
              transition={SPRING_TRANSITION}
            >
              <div className="section-head">
                <div className="eyebrow" data-han="课">
                  {cfg.subjects.eyebrow}
                </div>
                <h2>
                  {cfg.subjects.titleLine1}
                  <br />
                  <span className="highlight">
                    {cfg.subjects.titleHighlight}
                  </span>
                </h2>
                <p>{cfg.subjects.description}</p>
              </div>
              <div className="courses">
                <article className="subject-main">
                  <div>
                    <span className="badge">{cfg.subjects.mainBadge}</span>
                    <h3>{cfg.subjects.mainTitle}</h3>
                    <p>{cfg.subjects.mainDescription}</p>
                    <a className="btn" href="#hsk">
                      {cfg.subjects.mainCtaLabel}
                    </a>
                  </div>
                  <div className="han-card">
                    <strong lang="zh">{cfg.subjects.hanCardChar}</strong>
                    <small>{cfg.subjects.hanCardSub}</small>
                    <p>{cfg.subjects.hanCardNote}</p>
                  </div>
                </article>
                <div className="subject-side">
                  {cfg.subjects.secondary.map((subj, idx) => (
                    <article
                      className="subject-secondary"
                      key={`${subj.title}-${idx}`}
                    >
                      <div className="subject-symbol">{subj.symbol}</div>
                      <div>
                        <h3>{subj.title}</h3>
                        <p>{subj.description}</p>
                        <button
                          className="text-action"
                          type="button"
                          onClick={() => scrollToContact(subj.title)}
                        >
                          {subj.actionLabel}
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            </motion.div>
          </section>
        )}

        {/* HSK Roadmap */}
        {visibility.hsk && hskLevels.length > 0 && (
          <section className="section hsk" id="hsk">
            <motion.div
              className="wrap"
              initial={{ opacity: 0, y: 40, scale: 0.97 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.12 }}
              transition={SPRING_TRANSITION}
            >
              <div className="section-head">
                <div className="eyebrow" data-han="学">
                  {cfg.hsk.eyebrow}
                </div>
                <h2>
                  {cfg.hsk.titleLine1}
                  <br />
                  <span className="highlight">{cfg.hsk.titleHighlight}</span>
                </h2>
                <p>{cfg.hsk.description}</p>
              </div>

              <div
                className="hsk-selector"
                role="group"
                aria-label="Chọn mục tiêu HSK"
              >
                {hskLevels.map((lvl, idx) => {
                  const active = idx === selectedHskIdx % hskLevels.length;
                  return (
                    <button
                      key={`${lvl.key}-${idx}`}
                      type="button"
                      className={`hsk-tab ${active ? 'active' : ''}`}
                      aria-pressed={active}
                      onClick={() => {
                        setSelectedHskIdx(idx);
                        setHskAnswerIdx(null);
                      }}
                    >
                      <span className="han-num" lang="zh">
                        {lvl.hanNumeral}
                      </span>
                      <b>{lvl.tabTitle}</b>
                      <small>{lvl.tabSubtitle}</small>
                    </button>
                  );
                })}
              </div>

              <div className="hsk-layout">
                <article className="route-card" aria-live="polite">
                  <span className="mini-label">{activeLevel.levelLabel}</span>
                  <h3>{activeLevel.routeTitle}</h3>
                  <ul className="route-list">
                    {activeLevel.routeItems.map((item, idx) => (
                      <li key={`${item}-${idx}`}>
                        <b>✓</b> {item}
                      </li>
                    ))}
                  </ul>
                  <button
                    type="button"
                    className="btn"
                    onClick={() =>
                      scrollToContact(
                        cfg.contact.subjectOptions[0] ?? 'Tiếng Trung / HSK',
                        activeLevel.tabTitle,
                      )
                    }
                  >
                    {activeLevel.ctaLabel}
                  </button>
                  {activeLevel.noteSmall && (
                    <p className="note-small">{activeLevel.noteSmall}</p>
                  )}
                </article>

                <article className="sample-card">
                  <div className="sample-title">{activeLevel.quizTitle}</div>
                  <div className="sample-body">
                    <div className="hand" style={{ color: '#a62b70' }}>
                      {activeLevel.quizPrompt}
                    </div>
                    <p className="question">{activeLevel.question}</p>
                    <div className="sample-hanzi" lang="zh">
                      {activeLevel.hanzi}
                    </div>
                    <div className="options">
                      {activeLevel.answers.map((ans, idx) => {
                        const selected = hskAnswerIdx === idx;
                        const correct = idx === activeLevel.correctIndex;
                        return (
                          <button
                            key={`${ans}-${idx}`}
                            type="button"
                            aria-pressed={selected}
                            className={`answer ${
                              selected
                                ? correct
                                  ? 'selected correct'
                                  : 'selected incorrect'
                                : ''
                            }`}
                            onClick={() => setHskAnswerIdx(idx)}
                          >
                            {ans}
                          </button>
                        );
                      })}
                    </div>
                    <div className="answer-status" role="status">
                      {hskAnswerIdx === null
                        ? 'Chọn một đáp án để xem giải thích.'
                        : `${
                            hskAnswerIdx === activeLevel.correctIndex
                              ? '✓ Chính xác! '
                              : 'Chưa đúng. '
                          }${activeLevel.explanation}`}
                    </div>
                    <p className="sample-foot">{activeLevel.sampleFoot}</p>
                  </div>
                </article>
              </div>
            </motion.div>
          </section>
        )}

        {/* Exams */}
        {visibility.exams && (
          <section className="section" id="exams">
            <motion.div
              className="wrap"
              initial={{ opacity: 0, y: 40, scale: 0.97 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.12 }}
              transition={SPRING_TRANSITION}
            >
              <div className="section-head">
                <div className="eyebrow" data-han="考">
                  {cfg.exams.eyebrow}
                </div>
                <h2>{cfg.exams.title}</h2>
                <p>{cfg.exams.description}</p>
              </div>
              <ul className="exam-list">
                {cfg.exams.items.map((item, idx) => (
                  <li key={`${item.date}-${idx}`}>
                    <b>{item.date}</b>
                    <span>{item.deadline}</span>
                  </li>
                ))}
              </ul>
              <p className="note-small">
                {cfg.exams.notePrefix}
                {cfg.exams.linkUrl && (
                  <a
                    href={cfg.exams.linkUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <u>{cfg.exams.linkLabel}</u>
                  </a>
                )}
                {cfg.exams.noteSuffix}
              </p>
            </motion.div>
          </section>
        )}

        {/* Method */}
        {visibility.method && (
          <section className="section method" id="method">
            <motion.div
              className="wrap"
              initial={{ opacity: 0, y: 40, scale: 0.97 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.12 }}
              transition={SPRING_TRANSITION}
            >
              <div className="section-head">
                <div className="eyebrow" data-han="法">
                  {cfg.method.eyebrow}
                </div>
                <h2>
                  {cfg.method.titleLine1}
                  <br />
                  {cfg.method.titleLine2}
                </h2>
                <p>{cfg.method.description}</p>
              </div>
              <div className="steps">
                {cfg.method.steps.map((step, idx) => (
                  <article className="step" key={`${step.title}-${idx}`}>
                    <div className="step-han" lang="zh">
                      {step.hanChar}
                    </div>
                    <div className="number">{idx + 1}</div>
                    <h3>{step.title}</h3>
                    <p>{step.description}</p>
                  </article>
                ))}
              </div>
            </motion.div>
          </section>
        )}

        {/* Lesson Flow */}
        {visibility.lesson && (
          <section className="section" id="lesson">
            <motion.div
              className="wrap"
              initial={{ opacity: 0, y: 40, scale: 0.97 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.12 }}
              transition={SPRING_TRANSITION}
            >
              <div className="section-head">
                <div className="eyebrow" data-han="时">
                  {cfg.lesson.eyebrow}
                </div>
                <h2>{cfg.lesson.title}</h2>
                <p>{cfg.lesson.description}</p>
              </div>
              <ol className="flow">
                {cfg.lesson.items.map((item, idx) => (
                  <li key={`${item.title}-${idx}`}>
                    <LessonMockupFrame item={item} index={idx} />
                    <small>{item.duration}</small>
                    <h3>{item.title}</h3>
                    <p>{item.description}</p>
                  </li>
                ))}
              </ol>
            </motion.div>
          </section>
        )}

        {/* Results */}
        {visibility.results && (
          <section className="section results" id="results">
            <motion.div
              className="wrap result-grid"
              initial={{ opacity: 0, y: 40, scale: 0.97 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.12 }}
              transition={SPRING_TRANSITION}
            >
              <div className="copy">
                <div className="eyebrow" data-han="进">
                  {cfg.results.eyebrow}
                </div>
                <h2>
                  {cfg.results.titleLine1}
                  <br />
                  {cfg.results.titleLine2}
                </h2>
                <p>{cfg.results.description}</p>
                <ul className="checks">
                  {cfg.results.checks.map((item, idx) => (
                    <li key={`${item}-${idx}`}>
                      <span className="mini-check">✓</span> {item}
                    </li>
                  ))}
                </ul>
              </div>
              <article className="result-board">
                <div className="board-title">
                  {cfg.results.boardTitle}{' '}
                  <span className="pending" style={{ float: 'right', margin: 0 }}>
                    {cfg.results.boardBadge}
                  </span>
                </div>
                {cfg.results.rows.map((row, idx) => (
                  <div className="result-row" key={`${row.title}-${idx}`}>
                    <span className="n">{idx + 1}</span>
                    <div>
                      <b>{row.title}</b>
                      <p>{row.description}</p>
                    </div>
                  </div>
                ))}
                <div className="proof">
                  {cfg.results.proofImageUrl ? (
                    <img
                      src={cfg.results.proofImageUrl}
                      alt={cfg.results.proofTitle || 'Minh chứng kết quả'}
                    />
                  ) : (
                    <>
                      {cfg.results.proofTitle}
                      <br />
                      <b>{cfg.results.proofNote}</b>
                    </>
                  )}
                </div>
              </article>
            </motion.div>
          </section>
        )}

        {/* Achievements */}
        {visibility.achievements && (
          <section className="section achievements" id="achievements">
            <motion.div
              className="wrap"
              initial={{ opacity: 0, y: 40, scale: 0.97 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.12 }}
              transition={SPRING_TRANSITION}
            >
              <div className="section-head">
                <div className="eyebrow" data-han="奖">
                  {cfg.achievements.eyebrow}
                </div>
                <h2>
                  {cfg.achievements.titleLine1}
                  <br />
                  <span className="highlight">
                    {cfg.achievements.titleHighlight}
                  </span>
                </h2>
                <p>{cfg.achievements.description}</p>
              </div>
              <div className="achieve-grid">
                {cfg.achievements.items.map((item, idx) => (
                  <article
                    className="achievement"
                    key={`${item.title}-${idx}`}
                  >
                    <div
                      className={`certificate ${
                        item.tone === 'cream' ? '' : item.tone
                      }`}
                    >
                      {item.imageUrl ? (
                        <img src={item.imageUrl} alt={item.title} />
                      ) : (
                        <div className="cert-inner">
                          <b>{item.certTitle}</b>
                          <span>{item.certSubtitle}</span>
                        </div>
                      )}
                    </div>
                    <h3>{item.title}</h3>
                    <p>{item.description}</p>
                    {item.badge && <span className="pending">{item.badge}</span>}
                  </article>
                ))}
              </div>
            </motion.div>
          </section>
        )}

        {/* Feedback Wall */}
        {visibility.feedback && (
          <section className="section" id="feedback">
            <motion.div
              className="wrap"
              initial={{ opacity: 0, y: 40, scale: 0.97 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.12 }}
              transition={SPRING_TRANSITION}
            >
              <div className="section-head">
                <div className="eyebrow" data-han="话">
                  {cfg.feedback.eyebrow}
                </div>
                <h2>
                  {cfg.feedback.titleLine1}
                  <br />
                  <span className="highlight">
                    {cfg.feedback.titleHighlight}
                  </span>
                </h2>
                <p>{cfg.feedback.description}</p>
              </div>
              <div className="feedback-wall">
                {cfg.feedback.items.map((note, idx) => (
                  <article
                    className={`feedback-note ${
                      note.tone === 'cream' ? '' : note.tone
                    }`}
                    key={`${note.title}-${idx}`}
                  >
                    <i className="tape" />
                    <div className="feedback-note-avatar">
                      <img
                        src={
                          note.avatarUrl ||
                          DEFAULT_FEEDBACK_AVATARS[
                            idx % DEFAULT_FEEDBACK_AVATARS.length
                          ]
                        }
                        alt={note.title}
                      />
                    </div>
                    <div className="quote-mark">“</div>
                    {note.imageUrl && (
                      <img
                        src={note.imageUrl}
                        alt={note.title}
                        className="feedback-note-img"
                      />
                    )}
                    <h3>{note.title}</h3>
                    <p>{note.content}</p>
                    {note.badge && <span className="pending">{note.badge}</span>}
                  </article>
                ))}
              </div>
            </motion.div>
          </section>
        )}

        {/* Feedback Screenshots */}
        {visibility.feedbackScreenshots && (
          <section className="section" id="feedback-screenshots">
            <motion.div
              className="wrap"
              initial={{ opacity: 0, y: 40, scale: 0.97 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.12 }}
              transition={SPRING_TRANSITION}
            >
              <div className="section-head">
                <div className="eyebrow" data-han="话">
                  {cfg.feedbackScreenshots.eyebrow}
                </div>
                <h2>
                  {cfg.feedbackScreenshots.titleLine1}
                  <br />
                  <span className="highlight">
                    {cfg.feedbackScreenshots.titleHighlight}
                  </span>
                </h2>
                <p>{cfg.feedbackScreenshots.description}</p>
              </div>
              <div className="shot-grid">
                {cfg.feedbackScreenshots.items.map((shot, idx) => {
                  const resolvedShotUrl =
                    shot.imageUrl || DEFAULT_FEEDBACK_SHOTS[idx] || null;
                  return (
                    <article
                      className="shot-card"
                      key={`${shot.caption}-${idx}`}
                    >
                      {resolvedShotUrl ? (
                        <button
                          type="button"
                          className="shot-media"
                          onClick={() =>
                            setLightboxShot({
                              url: resolvedShotUrl,
                              caption: shot.caption,
                            })
                          }
                          title="Bấm để phóng to ảnh"
                        >
                          <img
                            src={resolvedShotUrl}
                            alt={shot.caption || `Feedback ${idx + 1}`}
                          />
                        </button>
                      ) : (
                        <div className="shot-media">
                          <div className="shot-placeholder" aria-hidden="true">
                            <div className="shot-bubble">
                              Cô ơi em vừa xem điểm HSK rồi ạ, mừng quá! 🎉
                            </div>
                            <div className="shot-bubble reply">
                              Chúc mừng em nha, cố gắng tiếp tục nhé! ♡
                            </div>
                            <span className="flow-shot-badge">ẢNH MẪU</span>
                          </div>
                        </div>
                      )}
                      <div className="shot-body">
                        {shot.tag && (
                          <span className="shot-tag">{shot.tag}</span>
                        )}
                        <p>{shot.caption}</p>
                      </div>
                    </article>
                  );
                })}
              </div>
            </motion.div>
          </section>
        )}

        {/* Schedule Planner */}
        {visibility.schedule && (
          <section className="section" id="schedule">
            <motion.div
              className="wrap plan-grid"
              initial={{ opacity: 0, y: 40, scale: 0.97 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.12 }}
              transition={SPRING_TRANSITION}
            >
              <div>
                <div className="eyebrow" data-han="表">
                  {cfg.schedule.eyebrow}
                </div>
                <h2>
                  {cfg.schedule.titlePrefix}
                  <span className="highlight">
                    {cfg.schedule.titleHighlight}
                  </span>
                </h2>
                <p className="lead">{cfg.schedule.description}</p>
                <ol className="how">
                  {cfg.schedule.howSteps.map((step, idx) => (
                    <li key={`${step.title}-${idx}`}>
                      <b>{idx + 1}</b>
                      <div>
                        <h3>{step.title}</h3>
                        <p>{step.description}</p>
                      </div>
                    </li>
                  ))}
                </ol>
                <a className="btn" href="#contact">
                  {cfg.schedule.ctaLabel}
                </a>
              </div>

              <div className="planner">
                <div className="coil" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                  <i />
                  <i />
                  <i />
                  <i />
                  <i />
                  <i />
                </div>
                <header>
                  <strong className="hand">{cfg.schedule.plannerTitle}</strong>
                  <span>{cfg.schedule.dateRange}</span>
                </header>
                <div className="days-scroll" tabIndex={0}>
                  <div className="days">
                    {cfg.schedule.days.map((day, idx) => (
                      <div className="day" key={`${day.dayLabel}-${idx}`}>
                        <h3>{day.dayLabel}</h3>
                        <time>{day.dateLabel}</time>
                        {day.offText && <p className="off">{day.offText}</p>}
                        {day.slots.map((slot, sIdx) => (
                          <p
                            className={`slot ${slot.tone}`}
                            key={`${slot.time}-${sIdx}`}
                          >
                            {slot.time}
                            <b>{slot.label}</b>
                          </p>
                        ))}
                      </div>
                    ))}
                  </div>
                </div>
                <ul className="legend">
                  {cfg.schedule.legends.map((leg, idx) => (
                    <li className={leg.tone} key={`${leg.label}-${idx}`}>
                      {leg.label}
                    </li>
                  ))}
                </ul>
                <div className="memo hand">
                  <strong>{cfg.schedule.memoTitle}</strong>
                  <br />
                  {cfg.schedule.memoSubtitle}
                </div>
              </div>
            </motion.div>
          </section>
        )}

        {/* Tuition */}
        {visibility.tuition && (
          <section className="section info-section" id="tuition">
            <motion.div
              className="wrap"
              initial={{ opacity: 0, y: 40, scale: 0.97 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.12 }}
              transition={SPRING_TRANSITION}
            >
              <div className="section-head">
                <div className="eyebrow" data-han="课">
                  {cfg.tuition.eyebrow}
                </div>
                <h2>
                  {cfg.tuition.titlePrefix}
                  <span className="highlight">
                    {cfg.tuition.titleHighlight}
                  </span>
                </h2>
                <p>{cfg.tuition.description}</p>
              </div>
              <div className="tuition-layout">
                <dl className="info-table">
                  {cfg.tuition.rows.map((row, idx) => (
                    <div key={`${row.label}-${idx}`}>
                      <dt>{row.label}</dt>
                      <dd>{row.value}</dd>
                    </div>
                  ))}
                </dl>
                <aside className="ticket">
                  <div className="hand">{cfg.tuition.ticketEyebrow}</div>
                  <h3>{cfg.tuition.ticketTitle}</h3>
                  <p>{cfg.tuition.ticketDescription}</p>
                  <a className="btn alt" href="#contact">
                    {cfg.tuition.ticketCtaLabel}
                  </a>
                </aside>
              </div>
            </motion.div>
          </section>
        )}

        {/* Resources */}
        {visibility.resources && (
          <section className="section solid" id="resources">
            <motion.div
              className="wrap"
              initial={{ opacity: 0, y: 40, scale: 0.97 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.12 }}
              transition={SPRING_TRANSITION}
            >
              <div className="section-head">
                <div className="eyebrow" data-han="书">
                  {cfg.resources.eyebrow}
                </div>
                <h2>
                  {cfg.resources.titleLine1}
                  <br />
                  <span className="highlight">
                    {cfg.resources.titleHighlight}
                  </span>
                </h2>
                <p>{cfg.resources.description}</p>
              </div>
              <div className="resource-grid">
                {cfg.resources.items.map((res, idx) => {
                  const open = Boolean(expandedResources[idx]);
                  return (
                    <article
                      className="resource"
                      key={`${res.title}-${idx}`}
                    >
                      <div className="resource-art">
                        <div className="mini-paper">
                          <b lang="zh">{res.hanText}</b>
                          <small>{res.subLabel}</small>
                        </div>
                      </div>
                      <div className="resource-content">
                        <h3>{res.title}</h3>
                        <p>{res.description}</p>
                        <button
                          className="text-action"
                          type="button"
                          aria-expanded={open}
                          onClick={() =>
                            setExpandedResources((prev) => ({
                              ...prev,
                              [idx]: !open,
                            }))
                          }
                        >
                          {open ? 'Thu gọn ↑' : 'Xem ví dụ →'}
                        </button>
                        {open && (
                          <div className="resource-expand">
                            {res.examples.map((ex, exIdx) => (
                              <div key={`${ex.zh}-${exIdx}`}>
                                <b className="zh" lang="zh">
                                  {ex.zh}
                                </b>{' '}
                                — {ex.meaning}
                                {ex.note && (
                                  <div style={{ color: '#a62b70' }}>
                                    {ex.note}
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            </motion.div>
          </section>
        )}

        {/* FAQ */}
        {visibility.faq && (
          <section className="section" id="faq">
            <motion.div
              className="wrap faq"
              initial={{ opacity: 0, y: 40, scale: 0.97 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.12 }}
              transition={SPRING_TRANSITION}
            >
              <div>
                <div className="eyebrow" data-han="问">
                  {cfg.faq.eyebrow}
                </div>
                <h2>{cfg.faq.title}</h2>
                <p>{cfg.faq.description}</p>
              </div>
              <div>
                {cfg.faq.items.map((item, idx) => (
                  <details key={`${item.question}-${idx}`}>
                    <summary>{item.question}</summary>
                    <p>{item.answer}</p>
                  </details>
                ))}
              </div>
            </motion.div>
          </section>
        )}

        {/* Contact */}
        {visibility.contact && (
          <section className="section contact" id="contact">
            <motion.div
              className="wrap contact-inner"
              initial={{ opacity: 0, y: 40, scale: 0.96 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.12 }}
              transition={SPRING_TRANSITION}
            >
              <div className="contact-copy">
                <div className="eyebrow" data-han="书">
                  {cfg.contact.eyebrow}
                </div>
                <h2>
                  {cfg.contact.titleLine1}
                  <br />
                  <span className="highlight">
                    {cfg.contact.titleHighlight}
                  </span>
                </h2>
                <p>{cfg.contact.description}</p>
                <div className="endnote">
                  <span className="zh" lang="zh">
                    {cfg.contact.endnoteZh}
                  </span>
                  {cfg.contact.endnoteText}
                </div>
              </div>

              <form className="form" onSubmit={handleContactSubmit}>
                <h3>{cfg.contact.formTitle}</h3>
                <div className="field">
                  <label htmlFor="tl-name">Họ và tên *</label>
                  <input
                    ref={nameInputRef}
                    id="tl-name"
                    required
                    maxLength={100}
                    autoComplete="name"
                    placeholder="Nhập họ và tên"
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                  />
                </div>
                <div className="field">
                  <label htmlFor="tl-contactInfo">
                    Email hoặc số điện thoại *
                  </label>
                  <input
                    id="tl-contactInfo"
                    required
                    maxLength={100}
                    placeholder="Nhập thông tin liên hệ"
                    value={contactInfo}
                    onChange={(e) => setContactInfo(e.target.value)}
                  />
                </div>
                <div className="field">
                  <label htmlFor="tl-subject">Môn học quan tâm</label>
                  <select
                    id="tl-subject"
                    value={contactSubject}
                    onChange={(e) => setContactSubject(e.target.value)}
                  >
                    {cfg.contact.subjectOptions.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
                {showTargetField && (
                  <div className="field">
                    <label htmlFor="tl-target">Mục tiêu tiếng Trung</label>
                    <select
                      id="tl-target"
                      value={contactTarget}
                      onChange={(e) => setContactTarget(e.target.value)}
                    >
                      <option value="">Chưa xác định</option>
                      {cfg.contact.targetOptions.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
                <div className="field">
                  <label htmlFor="tl-note">Nội dung cần tư vấn</label>
                  <textarea
                    id="tl-note"
                    maxLength={800}
                    placeholder={cfg.contact.notePlaceholder}
                    value={contactNote}
                    onChange={(e) => setContactNote(e.target.value)}
                  />
                </div>
                <button className="btn" type="submit" disabled={sendingContact}>
                  {sendingContact ? 'Đang gửi thông tin...' : cfg.contact.submitLabel}
                </button>
                <p className="form-hint">{cfg.contact.formHint}</p>
                {generatedNotice && (
                  <div className="notice" role="status">
                    <div>{generatedNotice}</div>
                    {!contactSent && (
                      <button
                        type="button"
                        className="btn alt"
                        onClick={handleCopyNotice}
                      >
                        {copyBtnLabel}
                      </button>
                    )}
                  </div>
                )}
              </form>
            </motion.div>
          </section>
        )}
      </main>

      <footer>
        <div className="wrap foot">
          <div className="foot-left">
            <a className="brand" href="#top">
              <span className="brand-icon" lang="zh">
                {cfg.brand.iconChar}
              </span>
              <span>
                <strong>
                  {cfg.brand.name}
                  <b>.</b>
                </strong>
                <small>{cfg.brand.tagline}</small>
              </span>
            </a>
            <p className="foot-summary">{cfg.footer.summary}</p>
          </div>

          {cfg.footer.showContactCard && (
            <nav
              className="foot-contacts"
              aria-label="Thông tin liên hệ và mạng xã hội"
            >
              {cfg.footer.phone && (
                <a
                  href={`tel:${cfg.footer.phone.replace(/\s+/g, '')}`}
                  className="foot-pill"
                >
                  <Phone aria-hidden="true" />
                  <span>{cfg.footer.phone}</span>
                </a>
              )}
              {cfg.footer.email && (
                <a href={`mailto:${cfg.footer.email}`} className="foot-pill">
                  <Mail aria-hidden="true" />
                  <span>{cfg.footer.email}</span>
                </a>
              )}
              {cfg.footer.socials.map((soc, idx) => (
                <a
                  key={`${soc.platform}-${idx}`}
                  href={soc.url || '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="foot-social"
                  title={soc.handle ? `${soc.label}: ${soc.handle}` : soc.label}
                  aria-label={soc.label}
                >
                  <SocialBrandIcon platform={soc.platform} />
                </a>
              ))}
            </nav>
          )}

          <a className="foot-top" href="#top">
            {cfg.footer.backToTopLabel}
          </a>
        </div>
      </footer>

      {!preview && cfg.footer.showContactCard && (
        <motion.aside
          className="floating-contacts"
          aria-label="Liên hệ nhanh"
          initial={{ opacity: 0, x: 24, scale: 0.9 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          transition={{ ...SPRING_TRANSITION, delay: 0.25 }}
        >
          {cfg.footer.phone && (
            <a
              href={`tel:${cfg.footer.phone.replace(/\s+/g, '')}`}
              className="floating-btn"
              title={`Gọi: ${cfg.footer.phone}`}
              aria-label={`Gọi điện ${cfg.footer.phone}`}
            >
              <Phone aria-hidden="true" />
            </a>
          )}
          {cfg.footer.email && (
            <a
              href={`mailto:${cfg.footer.email}`}
              className="floating-btn"
              title={`Email: ${cfg.footer.email}`}
              aria-label={`Gửi email ${cfg.footer.email}`}
            >
              <Mail aria-hidden="true" />
            </a>
          )}
          {cfg.footer.socials.map((soc, idx) => (
            <a
              key={`float-${soc.platform}-${idx}`}
              href={soc.url || '#'}
              target="_blank"
              rel="noopener noreferrer"
              className="floating-btn"
              title={soc.handle ? `${soc.label}: ${soc.handle}` : soc.label}
              aria-label={soc.label}
            >
              <SocialBrandIcon platform={soc.platform} />
            </a>
          ))}
        </motion.aside>
      )}

      {lightboxShot && (
        <div
          role="dialog"
          aria-modal="true"
          className="shot-lightbox"
          onClick={() => setLightboxShot(null)}
        >
          <div
            className="shot-lightbox-inner"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="shot-lightbox-close"
              aria-label="Đóng ảnh"
              onClick={() => setLightboxShot(null)}
            >
              ×
            </button>
            <img src={lightboxShot.url} alt={lightboxShot.caption} />
            {lightboxShot.caption && (
              <p style={{ marginTop: 8, fontSize: 13, fontWeight: 700 }}>
                {lightboxShot.caption}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
    </MotionConfig>
  );
}
