/* Feature layout from ngoclinh_ui/ngoclinh-landing-v4.html. */
import { NotificationCardsDemo } from "./desk-showcases";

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
          <div className="copy-module copy-notifications desk-notifications-copy">
            <div className="copy-kicker">MÈO NHẮC ĐÚNG LÚC</div>
            <div><b>01 · Trước giờ học</b><p>Nhắc trước lịch dạy và xác nhận buổi.</p></div>
            <div><b>02 · Cuối kỳ</b><p>Nhắc tổng kết học phí, công nợ.</p></div>
            <div><b>03 · Không bỏ sót</b><p>Hộp thư thông báo và trạng thái đã đọc.</p></div>
          </div>
        </div>
        <div
          className="visual object-visual"
        >
          <NotificationCardsDemo />
          <div className="visual-caption">
            {"Mô phỏng giao diện · không phải dữ liệu thật"}
          </div>
        </div>
      </div>
    </section>
  );
}
