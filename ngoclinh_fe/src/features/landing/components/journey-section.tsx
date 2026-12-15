/* Layout adapted from ngoclinh_ui/landing-v3.html. */
import type { CSSProperties } from "react";
import { JourneyMiniBroadcast } from "./journey-mini-broadcast";

export function JourneySection() {
  return (
    <section className="section journey" id="journey">
      <div className="wrap">
        <div className="journey-head reveal">
          <span className="hand-kick">{"từ sáng đến cuối tháng"}</span>
          <h2>
            {"Một ngày của "}
            <span className="highlight">{"cô giáo."}</span>
          </h2>
          <p>
            {
              "Từ lịch dạy trong ngày đến tổng kết cuối tháng: từng nghiệp vụ nối tiếp nhau, không cần nhớ mọi thứ cùng lúc."
            }
          </p>
        </div>
        <ol className="day reveal">
          <li style={{ "--c": "var(--y)" } as CSSProperties}>
            <span className="t">{"07:30"}</span>
            <h3>{"Mở sổ buổi sáng"}</h3>
            <p>
              {
                "Xem tổng quan: lịch hôm nay, buổi chờ xác nhận, việc cần xử lý."
              }
            </p>
          </li>
          <li style={{ "--c": "var(--m)" } as CSSProperties}>
            <span className="t">{"18:30"}</span>
            <h3>{"Mèo nhắc giờ dạy"}</h3>
            <p>{"Thông báo trước buổi học để kịp chuẩn bị bài."}</p>
          </li>
          <li style={{ "--c": "var(--p)" } as CSSProperties}>
            <span className="t">{"20:45"}</span>
            <h3>{"Dạy xong, bấm “Đã dạy”"}</h3>
            <p>{"Buổi học được ghi nhận cùng mức phí áp dụng."}</p>
          </li>
          <li style={{ "--c": "var(--lav)" } as CSSProperties}>
            <span className="t">{"Cuối tháng"}</span>
            <h3>{"Chốt học phí"}</h3>
            <p>{"Xem trước bảng phí từng bạn rồi chốt kỳ."}</p>
          </li>
          <li style={{ "--c": "var(--y)" } as CSSProperties}>
            <span className="t">{"Vài hôm sau"}</span>
            <h3>{"Tiền về, sổ gọn"}</h3>
            <p>{"Ghi nhận thanh toán, công nợ trở về 0đ."}</p>
          </li>
        </ol>
      </div>
      <JourneyMiniBroadcast />
    </section>
  );
}
