/* Feature layout from ngoclinh_ui/ngoclinh-landing-v4.html. */
import { SessionDemo } from "./demos";

export function SessionsSection() {
  return (
    <section
      className="section feature reverse alt-bg v4-feature"
      id="sessions"
    >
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
              <rect height="18" rx="2" width="18" x="3" y="3"></rect>
              <path d="m7 12 3 3 7-7"></path>
            </svg>
            {" 06 / BUỔI HỌC"}
          </div>
          <h2>
            {"Ghi lại "}
            <span className="copy-em em-mint">{"từng buổi dạy."}</span>
          </h2>
          <p>
            {
              "Mỗi buổi có trạng thái, ghi chú và mức phí riêng. Xác nhận kết quả để làm căn cứ tổng hợp học phí."
            }
          </p>
          <div className="copy-module copy-sessions">
            <div className="session-ticket">
              <div className="ticket-top">
                <span>{"PHIẾU GHI NHẬN"}</span>
                <span>{"✦"}</span>
              </div>
              <div className="ticket-status">
                <span className="status-mark pending">{"Chờ xác nhận"}</span>
                <span className="status-mark taught">{"✓ Đã dạy"}</span>
                <span className="status-mark absent">{"Nghỉ"}</span>
              </div>
              <p>{"Xác nhận đã dạy hoặc nghỉ học"}</p>
              <div className="ticket-divider"></div>
              <div className="ticket-bottom">
                <div className="copy-info-row">
                  <b>{"Chi tiết buổi"}</b>
                  <span>{"Điều chỉnh trạng thái, ghi chú và mức phí"}</span>
                </div>
                <div className="copy-info-row">
                  <b>{"Lịch sử"}</b>
                  <span>
                    {"Giữ lịch sử, không tự tính phí buổi chưa xác nhận"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div
          className="visual object-visual"
        >
          <SessionDemo />
          <div className="visual-caption">
            {"Mô phỏng giao diện · không phải dữ liệu thật"}
          </div>
        </div>
      </div>
    </section>
  );
}
