"use client";
import Image from "next/image";
import { useState } from "react";
export { BroadcastDemo } from "./broadcast-demo";
export { PinboardDemo } from "./pinboard-demo";

export function SessionDemo() {
  const [status, setStatus] = useState<"taught" | "absent" | "reset">("reset");
  const results = {
    taught: "Đã dạy · Phí phát sinh 150.000đ",
    absent: "Nghỉ học · Phí phát sinh 0đ",
    reset: "Chờ xác nhận · Phí phát sinh 0đ",
  };
  return (
    <div className="mini-paper session-demo">
      <b>{"Thử xác nhận buổi học A"}</b>
      <p>{"Mức phí áp dụng: 150.000đ"}</p>
      <div className="mini-actions">
        <button
          className="mini-btn mint"
          data-session="taught"
          onClick={() => setStatus("taught")}
          type="button"
        >
          {"Đã dạy"}
        </button>
        <button
          className="mini-btn pink"
          data-session="absent"
          onClick={() => setStatus("absent")}
          type="button"
        >
          {"Nghỉ"}
        </button>
        <button
          className="mini-btn"
          data-session="reset"
          onClick={() => setStatus("reset")}
          type="button"
        >
          {"Đặt lại"}
        </button>
      </div>
      <p aria-live="polite" id="session-result">
        {results[status]}
      </p>
    </div>
  );
}

const feeLessons = [
  { date: "03/12", taught: true }, { date: "07/12", taught: true },
  { date: "10/12", taught: false }, { date: "14/12", taught: true },
  { date: "17/12", taught: true }, { date: "21/12", taught: true },
  { date: "24/12", taught: true }, { date: "28/12", taught: true },
  { date: "29/12", taught: true }, { date: "31/12", taught: false },
];

export function TuitionDemo() {
  const [closed, setClosed] = useState(false);
  const [preview, setPreview] = useState(false);
  return (
    <div className="tuition-showcase" data-testid="tuition-paper-demo">
      <div className={"tuition-paper" + (closed ? " is-closed" : "")}>
        <span className="tuition-paperclip" aria-hidden="true" />
        <header className="tuition-paper-heading">
          <p>Sổ gia sư · Cô Linh</p>
          <h3>Bảng tổng kết học phí</h3>
          <small>Kỳ 12/2026 · {closed ? "ĐÃ CHỐT" : "DỰ KIẾN – CHƯA CHỐT"}</small>
        </header>
        <p className="tuition-paper-student"><b>Học sinh:</b> Nguyễn Minh An</p>
        <div className="tuition-table-wrap">
          <table className="tuition-paper-table">
            <thead><tr><th>Ngày dạy</th><th>Giờ</th><th>Trạng thái</th><th>Thành tiền</th></tr></thead>
            <tbody>
              {feeLessons.map(lesson => <tr key={lesson.date}>
                <td>{lesson.date}</td><td>19:00–20:30</td><td>{lesson.taught ? "Đã dạy" : "Nghỉ học"}</td><td>{lesson.taught ? "150.000đ" : "0đ"}</td>
              </tr>)}
              <tr className="tuition-adjustment"><td colSpan={3}>Giảm: Hỗ trợ học phí</td><td>−100.000đ</td></tr>
            </tbody>
          </table>
        </div>
        <div className="tuition-paper-total">Tổng học phí: <strong>1.100.000đ</strong></div>
        <p className="tuition-paper-note">Cảm ơn phụ huynh đã đồng hành cùng cô!</p>
        {closed && <div className="tuition-stamp" aria-hidden="true">ĐÃ CHỐT ✓</div>}
      </div>
      <div className="tuition-showcase-actions">
        <button className="mini-btn" id="fee-preview" onClick={() => setPreview(true)} type="button">Xem trước</button>
        <button className="mini-btn mint" id="fee-close" onClick={() => {setClosed(!closed); setPreview(false);}} type="button">{closed ? "Đặt lại minh họa" : "Chốt minh họa"}</button>
      </div>
      <p aria-live="polite" className="small" id="fee-result">{closed ? "Đã chốt minh họa · Khoản phải thu 1.100.000đ." : preview ? "Xem trước: 1.100.000đ · Chưa tạo khoản phải thu." : "Chưa tạo khoản phải thu."}</p>
    </div>
  );
}

export function PaymentDemo() {
  const [paid, setPaid] = useState(false);
  return (
    <div className="window source-preview">
      <div className="windowbody">
        <div className="source-pageheader">
          <div>
            <p>{"THANH TOÁN & CÔNG NỢ"}</p>
            <h3>
              <span className="highlight">{"Thanh toán"}</span>
            </h3>
            <small>{"Theo dõi tiền thực nhận, khoản còn nợ và lịch sử."}</small>
          </div>
          <span className="sample-label">{"DỮ LIỆU MẪU"}</span>
        </div>
        <div className="source-tabs">
          <span className="on">{"Công nợ theo kỳ"}</span>
          <span>{"Công nợ theo học sinh"}</span>
          <span>{"Sổ thu"}</span>
        </div>
        <div className="stats">
          <div className="stat yellow">
            <small>{"Phải thu"}</small>
            <strong>{"1.100k"}</strong>
            <small>{"Đã chốt"}</small>
          </div>
          <div className="stat mint">
            <small>{"Đã đóng"}</small>
            <strong>{paid ? "1.100k" : "600k"}</strong>
            <small>{paid ? "2 lần nhận" : "Lần 1"}</small>
          </div>
          <div className="stat pink">
            <small>{"Còn nợ"}</small>
            <strong>{paid ? "0đ" : "500k"}</strong>
            <small>{paid ? "Đã tất toán" : "Chưa tất toán"}</small>
          </div>
        </div>
        <div className="mini-paper">
          <b>{"Tiến độ thanh toán"}</b>
          <div className="meter">
            <i id="pay-meter" style={{ width: paid ? "100%" : "54.55%" }}></i>
          </div>
          <div className="mock-toolbar">
            <small id="pay-label">
              {paid ? "1.100.000 / 1.100.000đ" : "600.000 / 1.100.000đ"}
            </small>
            <span className={paid ? "tag mint" : "tag yellow"}>
              {paid ? "Đã đủ" : "Một phần"}
            </span>
          </div>
          <button
            className="mini-btn mint"
            id="pay-demo"
            onClick={() => setPaid(!paid)}
            type="button"
          >
            {paid ? "Đặt lại minh họa" : "Thử ghi nhận 500.000đ"}
          </button>
          <p aria-live="polite" id="pay-result">
            {paid ? "Đã thanh toán đủ · Còn nợ 0đ." : "Còn phải thu 500.000đ."}
          </p>
        </div>
      </div>
    </div>
  );
}

export function ChatDemo() {
  const [text, setText] = useState("");
  const [messages, setMessages] = useState<string[]>([]);
  function send() {
    if (!text.trim()) return;
    setMessages((items) => [...items.slice(-19), text.trim()]);
    setText("");
  }
  return (
    <div className="window source-preview">
      <div className="windowbody">
        <div className="source-pageheader">
          <div>
            <p>{"HỖ TRỢ TRỰC TUYẾN · 1:1"}</p>
            <h3>
              <span className="highlight">{"Admin Mèo hỗ trợ"}</span>
            </h3>
            <small>{"Chọn một Admin để trao đổi trực tiếp realtime."}</small>
          </div>
          <span className="sample-label">{"DỮ LIỆU MẪU"}</span>
        </div>
        <div className="chat-head">
          <Image
            alt="Admin Mèo"
            className="avatar source-meo"
            src="/images/landing/ec5cce034e.svg"
            loading="lazy"
            decoding="async"
            width={100}
            height={100}
          />
          <div>
            <b>{"Admin Mèo"}</b>
            <small>{"● Đang trực tuyến"}</small>
          </div>
          <span className="tag mint">{"1:1"}</span>
        </div>
        <div className="chat-msg">{"Cô Linh cần Mèo giúp gì hôm nay? 🐾"}</div>
        <div className="chat-msg mine">
          {"Mèo hướng dẫn mình tổng kết học phí nhé!"}
        </div>
        <div className="chat-msg">
          {"Cô vào mục Học phí, xem trước rồi xác nhận chốt kỳ nha ♡"}
        </div>
        <div
          className="demo-messages"
          role="log"
          aria-label="Tin nhắn minh họa"
        >
          {messages.map((message, index) => (
            <div className="chat-msg mine" key={index}>
              {message}
            </div>
          ))}
        </div>
        <form
          className="chat-input"
          onSubmit={(event) => {
            event.preventDefault();
            send();
          }}
        >
          <input
            aria-label="Tin nhắn minh họa"
            id="chat-text"
            value={text}
            onChange={(event) => setText(event.target.value)}
            maxLength={100}
            placeholder="Thử nhập lời nhắn…"
          />
          <button
            className="mini-btn yellow"
            id="chat-send"
            type="submit"
            disabled={!text.trim()}
          >
            {"Gửi"}
          </button>
        </form>
        <p aria-live="polite" className="small" id="chat-result">
          {messages.length
            ? "Tin nhắn mẫu đã hiển thị cục bộ, không gửi tới Admin."
            : "Mô phỏng cục bộ, không gửi tới Admin thật."}
        </p>
      </div>
    </div>
  );
}
