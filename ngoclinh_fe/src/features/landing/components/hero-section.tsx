import Image from "next/image";
/* Layout adapted from ngoclinh_ui/landing-v3.html. */
import Link from "next/link";

export function HeroSection() {
  return (
    <section className="hero" id="hero">
      <div className="wrap hero-grid">
        <div className="hero-copy">
          <div className="eyebrow">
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
              <path d="m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5z"></path>
            </svg>
            {" Sổ tay dành riêng cho gia sư"}
          </div>
          <h1>
            {"Sổ tay"}
            <br />
            <span className="highlight">{"gia sư."}</span>
            <span className="hand-hero">{"một ngày thật gọn ✦"}</span>
          </h1>
          <p>
            {
              "Học sinh, lịch dạy, học phí và những điều nhỏ bé mỗi ngày. Bớt một chút bận rộn, thêm một chút thảnh thơi. Mèo Béo luôn ở đây cùng cô."
            }
          </p>
          <div className="actions">
            <Link className="btn" href="/login" prefetch={false}>
              {"Đăng nhập "}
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
                <path d="M4 12h15m-6-6 6 6-6 6"></path>
              </svg>
            </Link>
            <a className="btn alt" href="#pinboard">
              {"Ghé góc nhỏ ♡"}
            </a>
          </div>
          <div className="hero-note">
            {"Đừng quên ăn tối trước khi dạy học nha!"}
          </div>
        </div>
        <div className="hero-art">
          <div className="window source-preview app-mini-shell">
            <aside
              aria-label="Điều hướng minh họa của hệ thống"
              className="app-mini-side"
            >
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
              <p className="app-mini-group">{"KHÔNG GIAN LÀM VIỆC"}</p>
              <a className="app-mini-link selected" href="#dashboard">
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
                  <rect height="7" rx="1" width="7" x="3" y="3"></rect>
                  <rect height="7" rx="1" width="7" x="14" y="3"></rect>
                  <rect height="7" rx="1" width="7" x="3" y="14"></rect>
                  <rect height="7" rx="1" width="7" x="14" y="14"></rect>
                </svg>
                <span>{"Tổng quan"}</span>
                <b>{"↗"}</b>
              </a>
              <a className="app-mini-link" href="#reports">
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
                  <path d="M3 3v18h18M7 17v-5m5 5V7m5 10V4"></path>
                </svg>
                <span>{"Báo cáo"}</span>
              </a>
              <a className="app-mini-link" href="#students">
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
                  <circle cx="9" cy="8" r="3"></circle>
                  <path d="M2 20v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2M16 5a3 3 0 0 1 0 6m2 3a4 4 0 0 1 4 4v2"></path>
                </svg>
                <span>{"Học sinh"}</span>
              </a>
              <a className="app-mini-link" href="#schedule">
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
                  <rect height="16" rx="2" width="18" x="3" y="5"></rect>
                  <path d="M7 2v6m10-6v6M3 11h18m-13 4h2m4 0h2m-8 3h2"></path>
                </svg>
                <span>{"Lịch dạy"}</span>
              </a>
              <a className="app-mini-link" href="#sessions">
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
                  <rect height="18" rx="2" width="18" x="3" y="3"></rect>
                  <path d="m7 12 3 3 7-7"></path>
                </svg>
                <span>{"Buổi học"}</span>
              </a>
              <a className="app-mini-link" href="#tasks">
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
                  <path d="M9 6h12M9 12h12M9 18h12M3 6l1 1 2-3M3 12l1 1 2-3M3 18l1 1 2-3"></path>
                </svg>
                <span>{"Sổ công việc"}</span>
              </a>
              <a className="app-mini-link" href="#pinboard">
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
                  <path d="m15 3 6 6-5 1-3 5-4 1-5-5 1-4 5-3zm-7 12-5 6"></path>
                </svg>
                <span>{"Góc ghi chú"}</span>
              </a>
              <p className="app-mini-group">{"TÀI CHÍNH"}</p>
              <a className="app-mini-link" href="#tuition">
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
                  <path d="M5 3h14v19l-3-2-4 2-4-2-3 2zM8 8h8m-8 4h8m-8 4h5"></path>
                </svg>
                <span>{"Học phí"}</span>
              </a>
              <a className="app-mini-link" href="#payments">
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
                  <rect height="15" rx="2" width="18" x="3" y="5"></rect>
                  <path d="M3 7 17 3v2m4 5h-6v5h6m-3-2.5h.01"></path>
                </svg>
                <span>{"Thanh toán"}</span>
              </a>
              <p className="app-mini-group">{"HỆ THỐNG"}</p>
              <a className="app-mini-link" href="#notifications">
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
                  <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-8 12a2 2 0 0 0 4 0"></path>
                </svg>
                <span>{"Thông báo"}</span>
              </a>
              <a className="app-mini-link" href="#settings">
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
                  <circle cx="12" cy="12" r="3"></circle>
                  <path d="m10 2-1 3-3 1-3 1-1 4 2 2v3l2 3 3-1 3 4 3-4 3 1 2-3v-3l2-2-1-4-3-1-3-1-1-3z"></path>
                </svg>
                <span>{"Cài đặt"}</span>
              </a>
              <a className="app-mini-link" href="#chat">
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
                  <path d="M21 11a9 8 0 0 1-9 8H8l-5 3 1-6a8 8 0 0 1-1-5 9 8 0 0 1 18 0ZM8 11h.01m4 0h.01m4 0h.01"></path>
                </svg>
                <span>{"Admin Mèo hỗ trợ"}</span>
              </a>
              <a className="app-mini-link" href="#settings">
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
                  <circle cx="12" cy="12" r="3"></circle>
                  <path d="m10 2-1 3-3 1-3 1-1 4 2 2v3l2 3 3-1 3 4 3-4 3 1 2-3v-3l2-2-1-4-3-1-3-1-1-3z"></path>
                </svg>
                <span>{"Hồ sơ cá nhân"}</span>
              </a>
              <div className="app-mini-profile">
                <span className="avatar mint">{"L"}</span>
                <div>
                  <b>{"Cô Linh"}</b>
                  <small>{"Gia sư"}</small>
                </div>
              </div>
            </aside>
            <div className="windowbody">
              <div className="source-pageheader">
                <div>
                  <p>{"SỔ GIẢNG DẠY"}</p>
                  <h3>
                    <span className="highlight">{"Tổng quan"}</span>
                  </h3>
                  <small>
                    {"Nắm nhanh lịch dạy, học phí và các việc cần xử lý."}
                  </small>
                </div>
                <span className="sample-label">{"DỮ LIỆU MẪU"}</span>
              </div>
              <div className="source-dash-toolbar">
                <span className="hello-note">{"Chào cô Linh! ✦"}</span>
                <span className="source-date">{"Kỳ theo dõi　12/2026"}</span>
              </div>
              <div className="stats">
                <div className="stat pink">
                  <small>{"Học sinh đang học"}</small>
                  <span className="stat-symbol yellow">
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
                      <circle cx="9" cy="8" r="3"></circle>
                      <path d="M2 20v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2M16 5a3 3 0 0 1 0 6m2 3a4 4 0 0 1 4 4v2"></path>
                    </svg>
                  </span>
                  <strong>{"12"}</strong>
                  <small>{"Hồ sơ hoạt động"}</small>
                </div>
                <div className="stat mint">
                  <small>{"Buổi đã dạy"}</small>
                  <span className="stat-symbol mint">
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
                      <rect height="18" rx="2" width="18" x="3" y="3"></rect>
                      <path d="m7 12 3 3 7-7"></path>
                    </svg>
                  </span>
                  <strong>{"28"}</strong>
                  <small>{"2 buổi cần xác nhận"}</small>
                </div>
                <div className="stat yellow">
                  <small>{"Học phí kỳ này"}</small>
                  <span className="stat-symbol pink">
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
                      <path d="M5 3h14v19l-3-2-4 2-4-2-3 2zM8 8h8m-8 4h8m-8 4h5"></path>
                    </svg>
                  </span>
                  <strong>{"4.200.000đ"}</strong>
                  <small>{"Đã chốt: 3,8 tr"}</small>
                </div>
                <div className="stat lav">
                  <small>{"Tổng công nợ"}</small>
                  <span className="stat-symbol none">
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
                      <rect height="15" rx="2" width="18" x="3" y="5"></rect>
                      <path d="M3 7 17 3v2m4 5h-6v5h6m-3-2.5h.01"></path>
                    </svg>
                  </span>
                  <strong>{"500.000đ"}</strong>
                  <small>{"2 khoản còn phải thu"}</small>
                </div>
              </div>
              <div className="source-quick">
                <a href="#students">{"＋ Thêm học sinh"}</a>
                <a href="#sessions">{"✓ Xác nhận buổi học"}</a>
                <a href="#tuition">{"Xem bảng học phí"}</a>
                <a href="#payments">{"Ghi nhận thanh toán"}</a>
              </div>
              <div className="mini-columns dashboard-columns">
                <div className="mini-paper">
                  <b>{"Lịch dạy sắp tới"}</b>
                  <div className="mrow">
                    <span>{"19:00"}</span>
                    <span>{"Học sinh A"}</span>
                    <span>
                      <span className="tag yellow">{"Hôm nay"}</span>
                    </span>
                  </div>
                  <div className="mrow">
                    <span>{"18:30"}</span>
                    <span>{"Học sinh B"}</span>
                    <span>
                      <span className="tag mint">{"Ngày mai"}</span>
                    </span>
                  </div>
                  <div className="mini-lesson">
                    <b>{"Buổi học chờ xác nhận"}</b>
                    <div className="mrow">
                      <span>
                        {"Học sinh A"}
                        <br />
                        <small>{"13/12 · 19:00"}</small>
                      </span>
                      <a className="mini-btn mint" href="#sessions">
                        {"Đã dạy"}
                      </a>
                      <a className="mini-btn pink" href="#sessions">
                        {"Nghỉ"}
                      </a>
                    </div>
                  </div>
                </div>
                <div className="mini-paper">
                  <b>{"Việc cần xử lý"}</b>
                  <p>{"2 buổi chờ xác nhận"}</p>
                  <p>{"1 kỳ cần chốt học phí"}</p>
                  <p>{"2 khoản còn phải thu"}</p>
                  <div className="mrow">
                    <span>{"Thực thu trong kỳ"}</span>
                    <b>{"3.300.000đ"}</b>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div aria-hidden="true" className="hero-paper hp-one">
            <span className="paper-tape-new"></span>
            {"2 buổi chờ"}
            <br />
            {"cô xác nhận! "}
            <span>{"✓"}</span>
          </div>
          <figure aria-hidden="true" className="hero-polaroid">
            <span className="paper-tape-new"></span>
            <Image
              alt=""
              src="/images/landing/ec5cce034e.svg"
              loading="lazy"
              decoding="async"
              width={100}
              height={100}
            />
            <figcaption>{"Admin Mèo ♡"}</figcaption>
          </figure>
          <div className="hero-art-caption">
            {"một góc làm việc thật dễ thương"}
          </div>
        </div>
      </div>
    </section>
  );
}
