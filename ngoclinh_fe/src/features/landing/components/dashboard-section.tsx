/* Feature layout from ngoclinh_ui/ngoclinh-landing-v4.html. */
import type { CSSProperties } from "react";

export function DashboardSection() {
  return (
    <section className="section feature v4-feature" id="dashboard">
      <div className="wrap feature-grid2 reveal">
        <div className="feature-copy">
          <div className="feature-label">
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
            {" 03 / TỔNG QUAN"}
          </div>
          <h2>
            {"Một ánh nhìn, nắm trọn "}
            <span className="copy-em em-mint">{"ngày dạy."}</span>
          </h2>
          <p>
            {
              "Bắt đầu ngày mới với những thông tin cần nhất: lịch sắp tới, buổi chưa xác nhận và tình hình học phí."
            }
          </p>
          <div className="copy-module copy-dashboard">
            <div className="copy-kicker">{"MỘT NƠI, BA GÓC NHÌN"}</div>
            <div className="copy-tiles">
              <div className="copy-mini t-pink">
                <span className="copy-icon" aria-hidden="true">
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
                <strong>{"Học sinh"}</strong>
                <span>
                  {"Theo dõi học sinh đang học và hoạt động giảng dạy"}
                </span>
              </div>
              <div className="copy-mini t-mint">
                <span className="copy-icon" aria-hidden="true">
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
                </span>
                <strong>{"Lịch dạy"}</strong>
                <span>{"Lịch dạy sắp tới trong 14 ngày"}</span>
              </div>
              <div className="copy-mini t-yellow">
                <span className="copy-icon" aria-hidden="true">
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
                <strong>{"Tài chính"}</strong>
                <span>{"Nhắc việc cần xử lý và tổng quan tài chính"}</span>
              </div>
            </div>
          </div>
        </div>
        <div
          className="visual"
          style={{ "--accent": "#69dfe1" } as CSSProperties}
        >
          <div className="window source-preview">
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
          <div className="visual-caption">
            {"Mô phỏng giao diện · không phải dữ liệu thật"}
          </div>
        </div>
      </div>
    </section>
  );
}
