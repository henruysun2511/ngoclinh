/* Feature layout from ngoclinh_ui/ngoclinh-landing-v4.html. */
import type { CSSProperties } from "react";

export function NotificationsSection() {
  return (
    <section className="section feature v4-feature" id="notifications">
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
              <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-8 12a2 2 0 0 0 4 0"></path>
            </svg>
            {" 11 / THÔNG BÁO"}
          </div>
          <h2>
            {"Không bỏ quên những "}
            <span className="copy-em em-pink">{"việc quan trọng."}</span>
          </h2>
          <p>
            {
              "Những lời nhắc xuất hiện đúng lúc để cô kịp chuẩn bị và hoàn thành các việc cần xử lý."
            }
          </p>
          <div className="copy-module copy-notifications">
            <div className="copy-kicker">{"MÈO NHẮC ĐÚNG LÚC"}</div>
            <div className="notification-stack">
              <div className="reminder-card r-yellow">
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
                <div>
                  <b>{"Sắp đến giờ dạy!"}</b>
                  <span>{"Nhắc trước lịch dạy và xác nhận buổi"}</span>
                </div>
              </div>
              <div className="reminder-card r-pink">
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
                    <path d="M5 3h14v19l-3-2-4 2-4-2-3 2zM8 8h8m-8 4h8m-8 4h5"></path>
                  </svg>
                </span>
                <div>
                  <b>{"Cuối tháng rồi nè ♡"}</b>
                  <span>{"Nhắc tổng kết học phí, công nợ"}</span>
                </div>
              </div>
              <div className="reminder-card r-mint">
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
                    <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-8 12a2 2 0 0 0 4 0"></path>
                  </svg>
                </span>
                <div>
                  <b>{"Không bỏ lỡ lời nhắc"}</b>
                  <span>{"Hộp thư thông báo và trạng thái đã đọc"}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div
          className="visual"
          style={{ "--accent": "#f6c964" } as CSSProperties}
        >
          <div className="window source-preview">
            <div className="windowbody">
              <div className="source-pageheader">
                <div>
                  <p>{"NHẮC NHỞ & THÔNG BÁO"}</p>
                  <h3>
                    <span className="highlight">{"Thông báo"}</span>
                  </h3>
                  <small>
                    {"Những lời nhắc để không bỏ sót việc cần làm."}
                  </small>
                </div>
                <span className="sample-label">{"DỮ LIỆU MẪU"}</span>
              </div>
              <div className="source-tabs">
                <span className="on">{"Tất cả"}</span>
                <span>{"Chưa đọc"}</span>
                <span>{"Đã đọc"}</span>
              </div>
              <div className="preview-inbox">
                <div className="notification">
                  <span className="ico-tile yellow">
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
                  <div>
                    <b>{"Sắp đến giờ dạy"}</b>
                    <p>{"Học sinh A · 19:00 – 20:30"}</p>
                    <small>{"Trước 30 phút"}</small>
                  </div>
                  <i className="unread"></i>
                </div>
                <div className="notification">
                  <span className="ico-tile mint">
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
                  <div>
                    <b>{"Buổi học cần xác nhận"}</b>
                    <p>{"Đã qua giờ kết thúc, hãy ghi nhận kết quả."}</p>
                    <small>{"Hôm nay"}</small>
                  </div>
                  <i className="unread"></i>
                </div>
                <div className="notification">
                  <span className="ico-tile pink">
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
                  <div>
                    <b>{"Tổng kết học phí"}</b>
                    <p>{"Đừng quên xem trước bảng phí cuối kỳ."}</p>
                    <small>{"Cuối tháng"}</small>
                  </div>
                  <i className="unread"></i>
                </div>
                <div className="notification">
                  <span className="ico-tile lav">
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
                  <div>
                    <b>{"Công nợ cần lưu ý"}</b>
                    <p>{"Có khoản chưa thanh toán đủ."}</p>
                    <small>{"Theo hạn thanh toán"}</small>
                  </div>
                  <i className="unread"></i>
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
