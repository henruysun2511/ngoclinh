/* Feature layout from ngoclinh_ui/ngoclinh-landing-v4.html. */
import { ReportPostersDemo } from "./desk-showcases";

export function ReportsSection() {
  return (
    <section className="section feature v4-feature" id="reports">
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
              <path d="M3 3v18h18M7 17v-5m5 5V7m5 10V4"></path>
            </svg>
            {" 09 / BÁO CÁO"}
          </div>
          <h2>
            {"Nhìn lại những gì bạn "}
            <span className="copy-em em-mint">{"đã làm được."}</span>
          </h2>
          <p>
            {
              "Một góc nhìn rõ ràng về công việc và tài chính, theo tháng hoặc theo từng học sinh."
            }
          </p>
          <div className="copy-module copy-reports">
            <div className="report-index">
              <span className="report-big">{"03"}</span>
              <div>
                <b>{"góc nhìn rõ ràng"}</b>
                <span>{"Giảng dạy, học phí & dòng tiền"}</span>
              </div>
            </div>
            <div className="report-rows">
              <div>
                <span className="report-index-no">{"01"}</span>
                <div>
                  <b>{"Giảng dạy"}</b>
                  <p>{"Báo cáo hoạt động giảng dạy và trạng thái buổi"}</p>
                </div>
                <span className="report-arrow">{"↗"}</span>
              </div>
              <div>
                <span className="report-index-no">{"02"}</span>
                <div>
                  <b>{"Học phí"}</b>
                  <p>{"Đối chiếu học phí dự kiến và đã chốt"}</p>
                </div>
                <span className="report-arrow">{"↗"}</span>
              </div>
              <div>
                <span className="report-index-no">{"03"}</span>
                <div>
                  <b>{"Dòng tiền"}</b>
                  <p>{"Phân biệt dòng tiền thực thu với công nợ"}</p>
                </div>
                <span className="report-arrow">{"↗"}</span>
              </div>
            </div>
          </div>
        </div>
        <div
          className="visual object-visual"
        >
          <ReportPostersDemo />
          <div className="visual-caption">
            {"Mô phỏng giao diện · không phải dữ liệu thật"}
          </div>
        </div>
      </div>
    </section>
  );
}
