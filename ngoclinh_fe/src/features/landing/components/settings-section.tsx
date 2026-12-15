/* Feature layout from ngoclinh_ui/ngoclinh-landing-v4.html. */
import { PersonalSettingsDemo } from "./desk-showcases";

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
          className="visual object-visual"
        >
          <PersonalSettingsDemo />
          <div className="visual-caption">
            {"Mô phỏng giao diện · không phải dữ liệu thật"}
          </div>
        </div>
      </div>
    </section>
  );
}
