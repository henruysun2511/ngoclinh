"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent } from "react";

export function usePinboardDemo() {
  const boardRef = useRef<HTMLDivElement>(null);
  const noteRef = useRef<HTMLDivElement>(null);
  const photoRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{
    x: number;
    y: number;
    left: number;
    top: number;
    id: number;
  } | null>(null);
  const [position, setPosition] = useState<{
    left: number;
    top: number;
  } | null>(null);
  const [path, setPath] = useState("");
  const [showString, setShowString] = useState(true);
  const [envelopeOpen, setEnvelopeOpen] = useState(false);

  const draw = useCallback(() => {
    const board = boardRef.current?.getBoundingClientRect();
    const note = noteRef.current
      ?.querySelector(".thumbpin")
      ?.getBoundingClientRect();
    const photo = photoRef.current
      ?.querySelector(".thumbpin")
      ?.getBoundingClientRect();
    if (!board || !note || !photo) return;
    const x1 = note.left + note.width / 2 - board.left;
    const y1 = note.top + note.height / 2 - board.top;
    const x2 = photo.left + photo.width / 2 - board.left;
    const y2 = photo.top + photo.height / 2 - board.top;
    setPath(
      `M${x1} ${y1} Q${(x1 + x2) / 2} ${Math.max(y1, y2) + 95} ${x2} ${y2}`,
    );
  }, []);

  const move = useCallback((left: number, top: number) => {
    const board = boardRef.current;
    const note = noteRef.current;
    if (!board || !note) return;
    const next = {
      left: Math.max(
        10,
        Math.min(board.clientWidth - note.offsetWidth - 12, left),
      ),
      top: Math.max(
        12,
        Math.min(board.clientHeight - note.offsetHeight - 12, top),
      ),
    };
    setPosition((current) =>
      current?.left === next.left && current.top === next.top ? current : next,
    );
  }, []);

  useEffect(() => {
    const frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [draw, position]);

  useEffect(() => {
    const observer = new ResizeObserver(() => {
      const note = noteRef.current;
      if (note) move(note.offsetLeft, note.offsetTop);
      draw();
    });
    if (boardRef.current) observer.observe(boardRef.current);
    if (photoRef.current) observer.observe(photoRef.current);
    return () => observer.disconnect();
  }, [draw, move]);

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    if (
      (event.target as HTMLElement).closest("label,input") ||
      event.button !== 0
    )
      return;
    drag.current = {
      x: event.clientX,
      y: event.clientY,
      left: event.currentTarget.offsetLeft,
      top: event.currentTarget.offsetTop,
      id: event.pointerId,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
    event.currentTarget.focus({ preventScroll: true });
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    const current = drag.current;
    if (!current || current.id !== event.pointerId) return;
    move(
      current.left + event.clientX - current.x,
      current.top + event.clientY - current.y,
    );
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.target !== event.currentTarget) return;
    const delta: Record<string, [number, number]> = {
      ArrowLeft: [-10, 0],
      ArrowRight: [10, 0],
      ArrowUp: [0, -10],
      ArrowDown: [0, 10],
    };
    const step = delta[event.key];
    if (!step) return;
    event.preventDefault();
    move(
      event.currentTarget.offsetLeft + step[0],
      event.currentTarget.offsetTop + step[1],
    );
  }

  return {
    boardRef,
    noteRef,
    photoRef,
    position,
    path,
    showString,
    setShowString,
    envelopeOpen,
    setEnvelopeOpen,
    noteHandlers: {
      onPointerDown,
      onPointerMove,
      onKeyDown,
      onPointerUp: () => {
        drag.current = null;
      },
      onPointerCancel: () => {
        drag.current = null;
      },
      onLostPointerCapture: () => {
        drag.current = null;
      },
    },
  };
}
