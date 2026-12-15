"use client";
import Image from "next/image";
import { useState } from "react";
export { BroadcastDemo } from "./broadcast-demo";
export { PinboardDemo } from "./pinboard-demo";

export function SessionDemo() {
  const [status, setStatus] = useState<"taught" | "absent" | "reset">("reset");
  const results = { taught: "Đã dạy · Phí phát sinh 150.000đ", absent: "Nghỉ học · Phí phát sinh 0đ", reset: "Chờ xác nhận · Phí phát sinh 0đ" };
  return (
    <div className="desk-session" data-testid="lesson-ticket-demo">
      <div className="desk-session-ticket">
        <div className="desk-ticket-top"><span>PHIẾU BUỔI HỌC</span><b>#0015</b></div>
        <div className="desk-ticket-student"><span className="desk-profile-avatar">A</span><div><h3>Buổi học của An</h3><small>15/12/2026 · 19:00 – 20:30</small></div></div>
        <div className="desk-ticket-row"><span>Mức phí áp dụng</span><strong>150.000đ</strong></div>
        <div className="desk-ticket-row"><span>Trạng thái</span><span className={"tag "+(status==="taught"?"mint":status==="absent"?"pink":"yellow")}>{status==="taught"?"Đã dạy":status==="absent"?"Nghỉ học":"Chờ xác nhận"}</span></div>
        <div className="desk-ticket-perforation" aria-hidden="true"/>
        <div className="desk-ticket-row"><span>Phí phát sinh minh họa</span><strong className="desk-ticket-amount">{status==="taught"?"150.000đ":"0đ"}</strong></div>
        {status!=="reset"&&<div className={"desk-ticket-stamp "+status}>{status==="taught"?"✓ ĐÃ DẠY":"NGHỈ HỌC"}</div>}
        <div className="mini-actions desk-ticket-actions">
          <button type="button" className="mini-btn mint" data-session="taught" onClick={()=>setStatus("taught")}>Đã dạy</button>
          <button type="button" className="mini-btn pink" data-session="absent" onClick={()=>setStatus("absent")}>Nghỉ</button>
          <button type="button" className="mini-btn" data-session="reset" onClick={()=>setStatus("reset")}>Đặt lại</button>
        </div>
        <p aria-live="polite" id="session-result">{results[status]}</p>
      </div>
      <p className="desk-hand">Từng buổi nhỏ, từng bước tiến.</p>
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
  const receipts = [{date:"05/12",amount:"600.000đ"},...(paid?[{date:"15/12",amount:"500.000đ"}]:[])];
  return (
    <div className="desk-payment" data-testid="payment-ledger-demo">
      <div className="desk-payment-book">
        <div className="desk-payment-head"><div><small>SỔ THU · KỲ 12/2026</small><h3>Tiền đã nhận</h3></div><span className={"tag "+(paid?"mint":"yellow")}>{paid?"Đã đóng đủ":"Đóng một phần"}</span></div>
        <div className="desk-payment-metrics">
          <div className="yellow"><small>Phải thu</small><b>1.100.000đ</b></div>
          <div className="mint"><small>Đã thu</small><b>{paid?"1.100.000đ":"600.000đ"}</b></div>
          <div className="pink"><small>Còn nợ</small><b>{paid?"0đ":"500.000đ"}</b></div>
        </div>
        <div className="desk-payment-progress"><div className="desk-pay-meter"><i id="pay-meter" style={{width:paid?"100%":"54.55%"}}/></div><small id="pay-label">{paid?"1.100.000 / 1.100.000đ":"600.000 / 1.100.000đ"}</small></div>
        <div className="desk-receipts">
          {receipts.map((receipt,index)=><article className="desk-receipt" key={receipt.date}><div><small>PHIẾU THU #{String(index+1).padStart(3,"0")}</small><b>{receipt.amount}</b></div><div><span>{receipt.date} · Chuyển khoản</span><small>✓ Có hiệu lực</small></div></article>)}
        </div>
        <button className="mini-btn mint" id="pay-demo" type="button" onClick={()=>setPaid(!paid)}>{paid?"Đặt lại minh họa":"Thử ghi nhận 500.000đ"}</button>
        <p id="pay-result" aria-live="polite">{paid?"Đã thanh toán đủ · Còn nợ 0đ.":"Còn phải thu 500.000đ."}</p>
      </div>
      <p className="desk-hand">Từng khoản tiền, đều có dấu vết.</p>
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
    <div className="desk-chat" data-testid="chat-showcase-demo">
      <div className="desk-chat-thread">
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
            <small>{"● Đang trực tuyến · minh họa"}</small>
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
