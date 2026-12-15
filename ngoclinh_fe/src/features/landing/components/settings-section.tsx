/* Feature layout from ngoclinh_ui/ngoclinh-landing-v4.html. */
import type { CSSProperties } from "react";

export function SettingsSection() {
  return (
    <section className="section feature v4-feature" id="settings">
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
              <circle cx="12" cy="12" r="3"></circle>
              <path d="m10 2-1 3-3 1-3 1-1 4 2 2v3l2 3 3-1 3 4 3-4 3 1 2-3v-3l2-2-1-4-3-1-3-1-1-3z"></path>
            </svg>
            {" 14 / CÁ NHÂN HÓA"}
          </div>
          <h2>
            {"Một cuốn sổ "}
            <span className="copy-em em-pink">{"theo cách của bạn."}</span>
          </h2>
          <p>
            {
              "Điều chỉnh những thiết lập phù hợp với thói quen giảng dạy của riêng mình."
            }
          </p>
          <div className="copy-module copy-settings">
            <div className="settings-index">
              <div className="setting-card">
                <div className="setting-top">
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
                  <b>{"Hồ sơ của mình"}</b>
                  <span className="setting-spark">{"✧"}</span>
                </div>
                <p>{"Hồ sơ, ảnh đại diện và đổi mật khẩu"}</p>
              </div>
              <div className="setting-card">
                <div className="setting-top">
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
                  <b>{"Thói quen làm việc"}</b>
                  <span className="setting-spark">{"✧"}</span>
                </div>
                <p>{"Cấu hình nhắc nhở, kỳ phí, hạn thanh toán"}</p>
              </div>
              <div className="setting-card">
                <div className="setting-top">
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
                  <b>{"Mẫu biểu riêng"}</b>
                  <span className="setting-spark">{"✧"}</span>
                </div>
                <p>{"Tùy chỉnh mẫu bảng học phí"}</p>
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
                  <p>{"CẤU HÌNH HỆ THỐNG"}</p>
                  <h3>
                    <span className="highlight">{"Cài đặt"}</span>
                  </h3>
                  <small>
                    {
                      "Thiết lập nhắc nhở, kỳ tổng kết học phí, thời hạn thanh toán và mẫu phiếu."
                    }
                  </small>
                </div>
                <span className="sample-label">{"DỮ LIỆU MẪU"}</span>
              </div>
              <div className="mock-toolbar">
                <b>{"Hồ sơ & cài đặt"}</b>
                <span className="tag mint">{"Gia sư"}</span>
              </div>
              <div className="preview-settings-panel">
                <div className="profile">
                  <span className="avatar pink">{"L"}</span>
                  <div>
                    <b>{"Cô Linh"}</b>
                    <small>
                      {"Ảnh đại diện · Thông tin cá nhân · Mật khẩu"}
                    </small>
                  </div>
                </div>
                <div className="mrow">
                  <span>{"Nhắc trước buổi học"}</span>
                  <span>{"30 phút"}</span>
                </div>
                <div className="mrow">
                  <span>{"Nhắc xác nhận"}</span>
                  <span>{"Sau buổi học"}</span>
                </div>
                <div className="mrow">
                  <span>{"Kỳ tổng kết"}</span>
                  <span>{"Theo tháng"}</span>
                </div>
                <div className="mrow">
                  <span>{"Hạn thanh toán"}</span>
                  <span>{"Theo cấu hình"}</span>
                </div>
                <div className="mrow">
                  <span>{"Mẫu bảng học phí"}</span>
                  <span>
                    <span className="tag yellow">{"Tùy chỉnh"}</span>
                  </span>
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
