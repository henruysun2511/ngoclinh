/* Layout adapted from ngoclinh_ui/landing-v3.html. */

export function FeaturesSection() {
  return (
    <section className="section overview" id="features">
      <div className="wrap">
        <div className="section-head reveal">
          <div className="eyebrow">{"02 / MỤC LỤC NHỎ"}</div>
          <h2>
            {"Một cuốn sổ, "}
            <span className="highlight">{"nhiều điều hay."}</span>
          </h2>
          <p>
            {
              "Mỗi chức năng có một góc riêng. Chọn mục bạn quan tâm hoặc cuộn xuống để khám phá lần lượt."
            }
          </p>
        </div>
        <div className="feature-grid">
          <div className="index-group index-pink reveal">
            <div className="index-label">
              <span>{"01"}</span>
              <b>{"Giảng dạy"}</b>
              <i aria-hidden="true">{"✦"}</i>
            </div>
            <div className="index-links">
              <a className="feature-card yellow reveal" href="#dashboard">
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
                <div className="bottom">
                  <strong>{"Tổng quan"}</strong>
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
                </div>
                <small>{"Một nơi nhìn tổng thể"}</small>
              </a>
              <a className="feature-card pink reveal" href="#students">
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
                <div className="bottom">
                  <strong>{"Học sinh"}</strong>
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
                </div>
                <small>{"Sổ hồ sơ riêng"}</small>
              </a>
              <a className="feature-card mint reveal" href="#schedule">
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
                <div className="bottom">
                  <strong>{"Lịch dạy"}</strong>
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
                </div>
                <small>{"Lịch ngày, tuần, tháng"}</small>
              </a>
              <a className="feature-card lav reveal" href="#sessions">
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
                <div className="bottom">
                  <strong>{"Buổi học"}</strong>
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
                </div>
                <small>{"Ghi nhận từng buổi"}</small>
              </a>
              <a className="feature-card mint reveal" href="#reports">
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
                <div className="bottom">
                  <strong>{"Báo cáo"}</strong>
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
                </div>
                <small>{"Giảng dạy và tài chính"}</small>
              </a>
            </div>
          </div>
          <div className="index-group index-yellow reveal">
            <div className="index-label">
              <span>{"02"}</span>
              <b>{"Tài chính"}</b>
              <i aria-hidden="true">{"✦"}</i>
            </div>
            <div className="index-links">
              <a className="feature-card yellow reveal" href="#tuition">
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
                <div className="bottom">
                  <strong>{"Học phí"}</strong>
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
                </div>
                <small>{"Tổng hợp và chốt phí"}</small>
              </a>
              <a className="feature-card pink reveal" href="#payments">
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
                <div className="bottom">
                  <strong>{"Thanh toán"}</strong>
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
                </div>
                <small>{"Tiền thực nhận & nợ"}</small>
              </a>
            </div>
          </div>
          <div className="index-group index-mint reveal">
            <div className="index-label">
              <span>{"03"}</span>
              <b>{"Góc làm việc"}</b>
              <i aria-hidden="true">{"✦"}</i>
            </div>
            <div className="index-links">
              <a className="feature-card lav reveal" href="#tasks">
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
                <div className="bottom">
                  <strong>{"Sổ công việc"}</strong>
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
                </div>
                <small>{"Việc hôm nay & Kanban"}</small>
              </a>
              <a className="feature-card pink reveal" href="#pinboard">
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
                <div className="bottom">
                  <strong>{"Góc ghi chú"}</strong>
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
                </div>
                <small>{"Ghim điều yêu thích"}</small>
              </a>
              <a className="feature-card yellow reveal" href="#notifications">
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
                <div className="bottom">
                  <strong>{"Thông báo"}</strong>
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
                </div>
                <small>{"Nhắc đúng lúc"}</small>
              </a>
            </div>
          </div>
          <div className="index-group index-lav reveal">
            <div className="index-label">
              <span>{"04"}</span>
              <b>{"Đồng hành"}</b>
              <i aria-hidden="true">{"✦"}</i>
            </div>
            <div className="index-links">
              <a className="feature-card mint reveal" href="#chat">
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
                <div className="bottom">
                  <strong>{"Chat hỗ trợ"}</strong>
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
                </div>
                <small>{"Trao đổi 1:1"}</small>
              </a>
              <a className="feature-card lav reveal" href="#settings">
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
                <div className="bottom">
                  <strong>{"Cài đặt"}</strong>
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
                </div>
                <small>{"Theo cách của bạn"}</small>
              </a>
              <a className="feature-card yellow reveal" href="#admin">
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
                  <path d="m12 2 9 4v6c0 5-5 8-9 10-4-2-9-5-9-10V6zM8 12l3 3 5-6"></path>
                </svg>
                <div className="bottom">
                  <strong>{"Quản trị"}</strong>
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
                </div>
                <small>{"Dành riêng cho Admin"}</small>
              </a>
            </div>
          </div>
        </div>
        <a className="future-index-link" href="#coming-soon"><span><strong>✦ Những điều Mèo Béo đang ấp ủ</strong><small>Điểm danh · Kho tài liệu · Sổ ghi chú · Mèo Gầy AI · Mèo Office — tính năng dự kiến</small></span><span aria-hidden="true">↘</span></a>
      </div>
    </section>
  );
}
