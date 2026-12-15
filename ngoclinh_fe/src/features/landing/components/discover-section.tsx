import Image from "next/image";
/* Layout adapted from ngoclinh_ui/landing-v3.html. */
import { DiscoverActions } from "./discover-actions";

export function DiscoverSection() {
  return (
    <section className="final creative-final" id="discover">
      <div className="wrap final-card reveal">
        <div>
          <div className="eyebrow">{"21 / MỘT NGÀY THẬT NHẸ NHÀNG"}</div>
          <span className="hand-kick">{"gửi bạn, từ Mèo Béo ♡"}</span>
          <h2>{"Dành thời gian cho việc bạn yêu."}</h2>
          <p>
            {
              "Còn những việc quản lý nhỏ nhặt, hãy để Mèo Béo đồng hành cùng bạn. Từng buổi dạy, từng khoản phí, từng điều đáng nhớ."
            }
          </p>
          <DiscoverActions />
        </div>
        <Image
          alt="Admin Mèo"
          className="cat source-meo"
          src="/images/landing/ec5cce034e.svg"
          loading="lazy"
          decoding="async"
          width={100}
          height={100}
        />
      </div>
    </section>
  );
}
