/* Feature layout from ngoclinh_ui/ngoclinh-landing-v4.html. */
import type { CSSProperties } from "react";
import { TuitionDemo } from "./demos";

export function TuitionSection() {
  return (
    <section className="section feature v4-feature" id="tuition">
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
              <path d="M5 3h14v19l-3-2-4 2-4-2-3 2zM8 8h8m-8 4h8m-8 4h5"></path>
            </svg>
            {" 07 / HỌC PHÍ"}
          </div>
          <h2>
            {"Cuối tháng, "}
            <span className="copy-em em-yellow">{"tổng kết thật gọn."}</span>
          </h2>
          <p>
            {
              "Học phí dựa trên các buổi đủ điều kiện, không phải phép nhân đơn giản từ lịch cố định."
            }
          </p>
          <div className="copy-module copy-tuition">
            <div className="receipt">
              <div className="receipt-top">
                <span>{"QUY TRÌNH TỔNG KẾT"}</span>
                <span>{"CUỐI KỲ"}</span>
              </div>
              <div className="receipt-line">
                <span>{"01"}</span>
                <div>
                  <b>{"Tổng hợp"}</b>
                  <p>{"Tổng hợp và điều chỉnh học phí theo kỳ"}</p>
                </div>
              </div>
              <div className="receipt-line">
                <span>{"02"}</span>
                <div>
                  <b>{"Xem trước"}</b>
                  <p>{"Xem trước bảng phí của từng học sinh"}</p>
                </div>
              </div>
              <div className="receipt-line">
                <span>{"03"}</span>
                <div>
                  <b>{"Chốt học phí"}</b>
                  <p>{"Chốt học phí để lưu bản chốt và khoản phải thu"}</p>
                </div>
              </div>
              <div className="receipt-total">
                <span>{"KẾT QUẢ"}</span>
                <b>{"Khoản phải thu rõ ràng ✓"}</b>
              </div>
            </div>
          </div>
        </div>
        <div
          className="visual"
          style={{ "--accent": "#f6c964" } as CSSProperties}
        >
          <TuitionDemo />
          <div className="visual-caption">
            {"Mô phỏng giao diện · không phải dữ liệu thật"}
          </div>
        </div>
      </div>
    </section>
  );
}
