/* Feature layout from ngoclinh_ui/ngoclinh-landing-v4.html. */
import type { CSSProperties } from "react";
import { PaymentDemo } from "./demos";

export function PaymentsSection() {
  return (
    <section
      className="section feature reverse alt-bg v4-feature"
      id="payments"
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
              <rect height="15" rx="2" width="18" x="3" y="5"></rect>
              <path d="M3 7 17 3v2m4 5h-6v5h6m-3-2.5h.01"></path>
            </svg>
            {" 08 / THANH TOÁN & CÔNG NỢ"}
          </div>
          <h2>
            {"Biết rõ "}
            <span className="copy-em em-pink">{"từng khoản tiền"}</span>
            {" đã nhận."}
          </h2>
          <p>
            {
              "Học phí cho biết cần thu bao nhiêu; thanh toán cho biết đã nhận bao nhiêu và còn nợ bao nhiêu."
            }
          </p>
          <div className="copy-module copy-payments">
            <div className="copy-kicker">
              {"CÔNG NỢ ĐƯỢC TÍNH NHƯ THẾ NÀO?"}
            </div>
            <div className="money-equation">
              <div>
                <b>{"Phải thu"}</b>
                <span>{"Học phí đã chốt"}</span>
              </div>
              <i>{"−"}</i>
              <div>
                <b>{"Đã thu"}</b>
                <span>{"Tiền đã nhận"}</span>
              </div>
              <i>{"="}</i>
              <div>
                <b>{"Còn nợ"}</b>
                <span>{"Dư chưa thu"}</span>
              </div>
            </div>
            <div className="money-details">
              <div>
                <span className="money-dot"></span>
                <p>{"Ghi nhận từng lần nhận tiền, kể cả trả một phần"}</p>
              </div>
              <div>
                <span className="money-dot"></span>
                <p>{"Theo dõi dư nợ và khoản quá hạn theo kỳ gốc"}</p>
              </div>
              <div>
                <span className="money-dot"></span>
                <p>{"Tra cứu lịch sử và điều chỉnh giao dịch"}</p>
              </div>
            </div>
          </div>
        </div>
        <div
          className="visual"
          style={{ "--accent": "#69dfe1" } as CSSProperties}
        >
          <PaymentDemo />
          <div className="visual-caption">
            {"Mô phỏng giao diện · không phải dữ liệu thật"}
          </div>
        </div>
      </div>
    </section>
  );
}
