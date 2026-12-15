"use client";
import Image from "next/image";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

export function BroadcastDemo() {
  const [visible, setVisible] = useState(false);
  const [sequence, setSequence] = useState(0);
  const [portalHost, setPortalHost] = useState<HTMLElement | null>(null);

  useEffect(() => {
    if (!visible) return;
    const timer = window.setTimeout(() => setVisible(false), 7500);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setVisible(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("keydown", onKey);
    };
  }, [visible, sequence]);

  return (
    <>
      <button
        className="mini-btn yellow"
        type="button"
        onClick={() => {
          setPortalHost(document.querySelector<HTMLElement>(".landing"));
          setVisible(true);
          setSequence((value) => value + 1);
        }}
      >
        Xem thử thông điệp mini
      </button>
      {portalHost &&
        createPortal(
          <div
            className={`mini-broadcast${visible ? " show" : ""}`}
            inert={!visible}
            aria-hidden={!visible}
          >
            <Image
              className="cat"
              src="/images/admin-meo-avatar.svg"
              alt=""
              width={95}
              height={95}
            />
            <div className="broadcast-bubble">
              <button
                type="button"
                aria-label="Đóng thông điệp"
                onClick={() => setVisible(false)}
              >
                <X className="icon" aria-hidden />
              </button>
              <div role="status">
                <b>Admin Mèo ♡</b>
                <p>
                  {visible
                    ? "Cô Linh nhớ uống nước và nghỉ ngơi một chút nha!"
                    : ""}
                </p>
              </div>
              <small>Thông điệp minh họa</small>
            </div>
          </div>,
          portalHost,
        )}
    </>
  );
}
