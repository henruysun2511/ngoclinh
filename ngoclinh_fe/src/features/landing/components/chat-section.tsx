/* Feature layout from ngoclinh_ui/ngoclinh-landing-v4.html. */
import type { CSSProperties } from "react";
import { ChatDemo } from "./demos";

export function ChatSection() {
  return (
    <section className="section feature reverse alt-bg v4-feature" id="chat">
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
              <path d="M21 11a9 8 0 0 1-9 8H8l-5 3 1-6a8 8 0 0 1-1-5 9 8 0 0 1 18 0ZM8 11h.01m4 0h.01m4 0h.01"></path>
            </svg>
            {" 13 / CHAT HỖ TRỢ"}
          </div>
          <h2>
            {"Có "}
            <span className="copy-em em-mint">{"Admin Mèo"}</span>
            {" bên cạnh."}
          </h2>
          <p>
            {
              "Một kênh hỗ trợ riêng giữa gia sư và quản trị viên, ngay trong không gian làm việc."
            }
          </p>
          <div className="copy-module copy-chat">
            <div className="copy-kicker">{"MỘT CUỘC TRÒ CHUYỆN NHỎ"}</div>
            <div className="copy-chat-thread">
              <div className="copy-bubble me">
                <small>{"Cô Linh"}</small>
                {" Mèo ơi, mình cần hỗ trợ!"}
              </div>
              <div className="copy-bubble meo">
                <small>{"Admin Mèo"}</small>
                {" Có Mèo ở đây rồi ♡"}
                <span>{"Trò chuyện 1:1 theo thời gian thực"}</span>
              </div>
              <div className="chat-capabilities">
                <div className="copy-info-row">
                  <b>{"Chia sẻ"}</b>
                  <span>{"Gửi ảnh, tìm kiếm tin nhắn"}</span>
                </div>
                <div className="copy-info-row">
                  <b>{"Kết nối"}</b>
                  <span>{"Trạng thái trực tuyến, đang nhập và đã đọc"}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div
          className="visual"
          style={{ "--accent": "#e88ec6" } as CSSProperties}
        >
          <ChatDemo />
          <div className="visual-caption">
            {"Mô phỏng giao diện · không phải dữ liệu thật"}
          </div>
        </div>
      </div>
    </section>
  );
}
