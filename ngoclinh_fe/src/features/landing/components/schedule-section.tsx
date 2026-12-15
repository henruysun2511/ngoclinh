/* Feature layout from ngoclinh_ui/ngoclinh-landing-v4.html. */
import type { CSSProperties } from "react";

export function ScheduleSection() {
  return (
    <section className="section feature v4-feature" id="schedule">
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
              <rect height="16" rx="2" width="18" x="3" y="5"></rect>
              <path d="M7 2v6m10-6v6M3 11h18m-13 4h2m4 0h2m-8 3h2"></path>
            </svg>
            {" 05 / LỊCH DẠY"}
          </div>
          <h2>
            {"Sắp xếp thời gian, "}
            <span className="copy-em em-yellow">{"không lo trùng lịch."}</span>
          </h2>
          <p>
            {
              "Từ một khung giờ cố định đến một buổi học phát sinh, lịch dạy giúp cô chủ động cả tuần."
            }
          </p>
          <div className="copy-module copy-schedule">
            <div className="copy-kicker">{"TỪ LỊCH CỐ ĐỊNH ĐẾN BUỔI DẠY"}</div>
            <ol className="copy-steps">
              <li>
                <span className="step-index">{"01"}</span>
                <div>
                  <b>{"Thiết lập một lần"}</b>
                  <p>{"Thiết lập lịch cố định và sinh buổi học"}</p>
                </div>
              </li>
              <li>
                <span className="step-index">{"02"}</span>
                <div>
                  <b>{"Xem lịch linh hoạt"}</b>
                  <p>{"Xem lịch ngày, tuần, tháng"}</p>
                </div>
              </li>
              <li>
                <span className="step-index">{"03"}</span>
                <div>
                  <b>{"Chủ động thay đổi"}</b>
                  <p>{"Thêm, chuyển, hủy buổi và kiểm tra xung đột"}</p>
                </div>
              </li>
            </ol>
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
                  <p>{"QUẢN LÝ LỊCH DẠY"}</p>
                  <h3>
                    <span className="highlight">{"Lịch dạy"}</span>
                  </h3>
                  <small>
                    {
                      "Theo dõi lịch dạy theo ngày, tuần, tháng và quản lý lịch cố định."
                    }
                  </small>
                </div>
                <span className="sample-label">{"DỮ LIỆU MẪU"}</span>
              </div>
              <div className="source-tabs">
                <span className="on">{"Lịch dạy"}</span>
                <span>{"Chờ xác nhận"}</span>
                <span>{"Lịch cố định"}</span>
              </div>
              <div className="mock-toolbar">
                <b>{"Tuần 14 – 20/12"}</b>
                <span className="tiny-tabs">
                  {"Ngày "}
                  <b>{"Tuần"}</b>
                  {" Tháng"}
                </span>
              </div>
              <div className="calendar">
                <div className="cal-day">
                  <b>{"T2"}</b>
                  <small>{"14"}</small>
                  <div className="event pink">
                    {"19:00"}
                    <br />
                    {"A"}
                  </div>
                </div>
                <div className="cal-day">
                  <b>{"T3"}</b>
                  <small>{"15"}</small>
                  <div className="event mint">
                    {"18:30"}
                    <br />
                    {"B"}
                  </div>
                </div>
                <div className="cal-day">
                  <b>{"T4"}</b>
                  <small>{"16"}</small>
                  <span className="free">{"—"}</span>
                </div>
                <div className="cal-day">
                  <b>{"T5"}</b>
                  <small>{"17"}</small>
                  <div className="event pink">
                    {"19:00"}
                    <br />
                    {"A"}
                  </div>
                </div>
                <div className="cal-day">
                  <b>{"T6"}</b>
                  <small>{"18"}</small>
                  <div className="event yellow">
                    {"17:00"}
                    <br />
                    {"C"}
                  </div>
                </div>
                <div className="cal-day">
                  <b>{"T7"}</b>
                  <small>{"19"}</small>
                  <span className="free">{"—"}</span>
                </div>
                <div className="cal-day">
                  <b>{"CN"}</b>
                  <small>{"20"}</small>
                  <span className="free">{"—"}</span>
                </div>
              </div>
              <div className="mini-paper">
                <b>{"Lịch cố định của A"}</b>
                <p>{"Thứ 2, thứ 5 · 19:00 – 20:30"}</p>
                <p>{"Thiết lập một lần, sinh các buổi theo mẫu."}</p>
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
