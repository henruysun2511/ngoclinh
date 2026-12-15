/* Feature layout from ngoclinh_ui/ngoclinh-landing-v4.html. */
import { WeeklyCalendarDemo } from "./weekly-calendar-demo";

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
          className="visual object-visual"
        >
          <WeeklyCalendarDemo />
          <div className="visual-caption">
            {"Mô phỏng giao diện · không phải dữ liệu thật"}
          </div>
        </div>
      </div>
    </section>
  );
}
