"use client";
import Image from "next/image";
import { BotanicalSvg } from "@/features/pinboard/components/pinboard-botanical";
import { StampSvg } from "@/features/pinboard/components/pinboard-stamp";
import { Heart, Sparkles } from "lucide-react";
import { PinboardTools } from "./pinboard-tools";
import { usePinboardDemo } from "./pinboard-behavior";
export function PinboardDemo() {
  const {
    boardRef,
    noteRef,
    photoRef,
    position,
    path,
    showString,
    setShowString,
    envelopeOpen,
    setEnvelopeOpen,
    noteHandlers,
  } = usePinboardDemo();
  return (
    <div className="board-window">
      <div className="source-pin-head">
        <p>{"GÓC NHỎ CỦA RIÊNG BẠN"}</p>
        <h3>
          <span className="highlight">{"Góc ghi chú"}</span>
        </h3>
        <small>
          {
            "Ghim những điều cần nhớ, những tấm ảnh yêu thích và chút cảm hứng mỗi ngày."
          }
        </small>
      </div>
      <PinboardTools compact />
      <div className="board-titleline">
        <b>{"Góc của mình"}</b>
        <span>{" Kéo thả để sắp xếp ✧"}</span>
      </div>
      <div className="board" id="demo-board" ref={boardRef}>
        <svg
          aria-hidden="true"
          className="strings"
          id="strings"
          style={{ visibility: showString ? "visible" : "hidden" }}
        >
          <path
            fill="none"
            id="string-path"
            d={path}
            stroke="#b84959"
            strokeLinecap="round"
            strokeWidth="3"
          ></path>
        </svg>
        <div
          aria-label="Giấy ghi chú, kéo để di chuyển"
          className="paper-note draggable"
          id="board-note"
          ref={noteRef}
          style={position || undefined}
          {...noteHandlers}
          aria-describedby="board-help"
          tabIndex={0}
        >
          <i className="thumbpin"></i>
          <b>{"Tuần này ✦"}</b>
          <label>
            <input defaultChecked type="checkbox" />
            {" Soạn bài"}
          </label>
          <label>
            <input type="checkbox" />
            {" Đọc sách"}
          </label>
          <label>
            <input type="checkbox" />
            {" Nghỉ ngơi"}
          </label>
        </div>
        <div className="polaroid" id="board-photo" ref={photoRef}>
          <i className="thumbpin mintpin"></i>
          <div className="polaroid-photo">
            <Image
              src="/images/landing/pinboard-photo.png"
              alt="Khoảnh khắc cá nhân được ghim trên bảng ghi chú"
              width={754}
              height={1210}
              sizes="(max-width: 740px) 24vw, 200px"
            />
          </div>
          <span>{"Khoảnh khắc của mình ♡"}</span>
        </div>
        <div className="pressed-flower" aria-hidden="true">
          <BotanicalSvg kind="lavender" />
        </div>
        <button
          aria-expanded={envelopeOpen}
          aria-label={
            envelopeOpen ? "Đóng phong bì minh họa" : "Mở phong bì minh họa"
          }
          className={envelopeOpen ? "envelope open" : "envelope"}
          id="envelope"
          onClick={() => setEnvelopeOpen(!envelopeOpen)}
          type="button"
        >
          <span className="letter-paper">
            {"Gửi mình,"}
            <br />
            {"Hãy nhớ dành thời gian cho những điều yêu thích nhé! ♡"}
          </span>
          <span className="envelope-front"></span>
          <span className="seal">
            <Heart className="pin-react-icon" aria-hidden="true" />
          </span>
          <span className="env-caption">{"Một lời nhắn nhỏ"}</span>
        </button>
        <div className="stamp system-stamp" aria-hidden="true">
          <StampSvg kind="love_mail" />
        </div>
        <span className="board-doodle">
          <Sparkles aria-hidden="true" />
        </span>
      </div>
      <div className="board-footer">
        <small id="board-help">
          {
            "Kéo giấy vàng hoặc dùng phím mũi tên · Bấm phong bì · Tích checklist"
          }
        </small>
        <button
          className="mini-btn"
          id="toggle-string"
          aria-pressed={showString}
          onClick={() => setShowString(!showString)}
          type="button"
        >
          {"Ẩn / hiện dây"}
        </button>
      </div>
    </div>
  );
}
