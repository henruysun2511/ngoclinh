"use client";

import { useEffect, useRef } from "react";
import { MiniBroadcastWalker } from "@/features/broadcasts/components/mini-broadcast-walker";

export function JourneyMiniBroadcast() {
  const track = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = track.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => {
      element.style.setProperty(
        "--mini-play-state",
        entry.isIntersecting ? "running" : "paused",
      );
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="journey-mini-broadcast" ref={track}>
      <MiniBroadcastWalker
        contained
        data={{
          sender_name: "Admin Mèo Béo",
          sender_avatar_url: "/images/landing/admin-meo-avatar-yellow.svg",
          message: "Nhớ nghỉ ngơi nhó!",
          blocking_mode: "DISMISSIBLE",
          motion_direction: "RIGHT_TO_LEFT",
        }}
      />
    </div>
  );
}
