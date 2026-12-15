/* Feature layout from ngoclinh_ui/ngoclinh-landing-v4.html. */
import type { CSSProperties } from "react";
import { BroadcastDemo } from "./demos";

export function AdminSection() {
  return (
    <section className="section feature reverse alt-bg v4-feature" id="admin">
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
              <path d="m12 2 9 4v6c0 5-5 8-9 10-4-2-9-5-9-10V6zM8 12l3 3 5-6"></path>
            </svg>
            {" 15 / QUẢN TRỊ HỆ THỐNG"}
          </div>
          <h2>
            {"Đằng sau một góc làm việc "}
            <span className="copy-em em-yellow">{"gọn gàng."}</span>
          </h2>
          <p>
            {
              "Không gian dành riêng cho quản trị viên vận hành hệ thống và hỗ trợ gia sư."
            }
          </p>
          <div className="copy-module copy-admin">
            <div className="admin-root">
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
                  <path d="m12 2 9 4v6c0 5-5 8-9 10-4-2-9-5-9-10V6zM8 12l3 3 5-6"></path>
                </svg>
              </span>
              <b>{"Admin Mèo"}</b>
              <span>{"VẬN HÀNH HỆ THỐNG"}</span>
            </div>
            <div className="admin-connector"></div>
            <div className="admin-branches">
              <div>
                <b>{"Tài khoản"}</b>
                <p>{"Dashboard quản trị và quản lý tài khoản"}</p>
              </div>
              <div>
                <b>{"Hoạt động"}</b>
                <p>{"Tra cứu nhật ký hoạt động"}</p>
              </div>
              <div>
                <b>{"Hỗ trợ"}</b>
                <p>{"Gửi thông điệp, thông điệp mini và hỗ trợ chat"}</p>
              </div>
            </div>
          </div>
        </div>
        <div
          className="visual"
          style={{ "--accent": "#d5c3eb" } as CSSProperties}
        >
          <div className="window source-preview">
            <div className="windowbody">
              <div className="source-pageheader">
                <div>
                  <p>{"SỔ TAY QUẢN TRỊ"}</p>
                  <h3>
                    <span className="highlight">{"Quản trị hệ thống"}</span>
                  </h3>
                  <small>
                    {"Quản lý tài khoản gia sư và vận hành hệ thống Mèo Béo."}
                  </small>
                </div>
                <span className="sample-label">{"DỮ LIỆU MẪU"}</span>
              </div>
              <div className="stats">
                <div className="stat pink">
                  <small>{"Tài khoản"}</small>
                  <strong>{"Gia sư"}</strong>
                  <small>{"Quản lý quyền"}</small>
                </div>
                <div className="stat mint">
                  <small>{"Thông điệp"}</small>
                  <strong>{"Admin"}</strong>
                  <small>{"Gửi / thu hồi"}</small>
                </div>
              </div>
              <div className="mrow">
                <span>{"Nhật ký hoạt động"}</span>
                <span>{"Tra cứu"}</span>
              </div>
              <div className="mrow">
                <span>{"Thông điệp mini"}</span>
                <span>{"Xem trước chuyển động"}</span>
              </div>
              <div className="mini-paper">
                <b>{"Trạm sạc năng lượng giữa tuần!"}</b>
                <p>{"Cô nhớ nghỉ ngơi và uống đủ nước nhé."}</p>
                <BroadcastDemo />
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
