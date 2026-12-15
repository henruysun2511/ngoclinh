import Image from "next/image";
import { Github, Globe, Linkedin, Mail, Phone } from "lucide-react";

const authorContacts = [
  {
    label: "Điện thoại",
    text: "+84 362 832 880",
    href: "tel:+84362832880",
    icon: Phone,
  },
  {
    label: "Gmail",
    text: "huysun2511@gmail.com",
    href: "mailto:huysun2511@gmail.com",
    icon: Mail,
  },
  {
    label: "LinkedIn",
    text: "linkedin.com/in/nhat-huy-dang-455568328",
    href: "https://linkedin.com/in/nhat-huy-dang-455568328",
    icon: Linkedin,
  },
  {
    label: "GitHub",
    text: "github.com/henruysun2511",
    href: "https://github.com/henruysun2511",
    icon: Github,
  },
  {
    label: "Portfolio",
    text: "dang-nhat-huy-portfolio.vercel.app",
    href: "https://dang-nhat-huy-portfolio.vercel.app/",
    icon: Globe,
  },
] as const;

export function LandingFooter() {
  return (
    <footer className="footer">
      <section
        className="wrap footer-author"
        aria-labelledby="footer-author-name"
      >
        <div className="footer-author-profile">
          <a
            href="https://github.com/henruysun2511"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub của Huy Sun"
            className="footer-author-avatar"
          >
            <Image
              src="/images/landing/huy-sun-admin-avatar.png"
              alt="Ảnh đại diện Huy Sun"
              width={88}
              height={88}
              sizes="88px"
            />
          </a>
          <div>
            <span className="footer-author-kicker">TÁC GIẢ & LIÊN HỆ</span>
            <h2 id="footer-author-name">Huy Sun</h2>
            <p>Tác giả Mèo Béo · Sổ tay gia sư</p>
          </div>
        </div>
        <nav
          className="footer-author-contacts"
          aria-label="Liên hệ tác giả Huy Sun"
        >
          {authorContacts.map(({ label, text, href, icon: Icon }) => (
            <a
              key={label}
              href={href}
              {...(href.startsWith("https:")
                ? { target: "_blank", rel: "noopener noreferrer" }
                : {})}
            >
              <span className="footer-contact-icon">
                <Icon aria-hidden="true" />
              </span>
              <span className="footer-contact-text">
                <small>{label}</small>
                <span>{text}</span>
              </span>
            </a>
          ))}
        </nav>
      </section>
      <div className="wrap footer-grid">
        <a className="brand" href="#top">
          <span className="brand-icon">
            <svg
              aria-hidden="true"
              className="icon"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="1.8"
              viewBox="0 0 24 24"
            >
              <path d="M12 6C9 3 5 3 2 4v15c4-1 7-1 10 2 3-3 6-3 10-2V4c-3-1-7-1-10 2v15"></path>
            </svg>
          </span>
          <span>
            <strong>
              {"Mèo Béo"}
              <span>{"."}</span>
            </strong>
            <small>{"sổ tay gia sư"}</small>
          </span>
        </a>
        <p>
          Mèo Béo · Sổ tay gia sư. Các số liệu, học sinh, lịch và hội thoại trên
          trang là dữ liệu minh họa.
        </p>
        <div className="footer-links">
          <a href="#top">{"Về đầu trang ↑"}</a>
        </div>
      </div>
    </footer>
  );
}
