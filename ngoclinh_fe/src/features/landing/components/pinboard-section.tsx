/* Layout adapted from ngoclinh_ui/landing-v3.html. */
import { PinboardDemo } from "./demos";
import { PinboardTools, PinboardSmartTools } from "./pinboard-tools";
import { Heart } from "lucide-react";

export function PinboardSection() {
  return (
    <section className="section pin-section creative-pin" id="pinboard">
      <div className="wrap">
        <div className="section-head reveal">
          <div className="eyebrow">{"12 / GÓC NHỎ CỦA RIÊNG BẠN"}</div>
          <span className="hand-kick">{"góc nhỏ của riêng mình ♡"}</span>
          <h2>
            {"Nơi những "}
            <br />
            <span className="highlight">{"ý tưởng nhỏ bắt đầu."}</span>
            <Heart className="pin-heading-heart" aria-hidden="true" />
          </h2>
          <p>
            {
              "Ghim những điều cần nhớ, những tấm ảnh yêu thích và chút cảm hứng mỗi ngày. Một chiếc bảng sáng tạo mang dấu ấn riêng."
            }
          </p>
        </div>
        <div className="board-layout reveal">
          <PinboardDemo />
          <div className="pin-side">
            <h3>{"Trang trí giấy"}</h3>
            <PinboardTools />
            <p>
              {
                "Đổi nền, sắp xếp vật phẩm, hoàn tác và sao lưu bảng. Tự tay tạo một góc nhỏ với giấy note, ảnh, tem thư và hoa ép."
              }
            </p>
          </div>
        </div>
        <PinboardSmartTools />
        <p className="pin-endnote hand-kick">
          {"Một tờ giấy, một tấm ảnh, một chút cảm hứng mỗi ngày."}
        </p>
      </div>
    </section>
  );
}
