"use client";

import { useEffect } from "react";

const revealTargets = [
  ".hero-copy",
  ".hero-art",
  ".creative-strip",
  "#features .section-head",
  "#features .index-group",
  ".v4-feature .feature-copy",
  ".v4-feature .visual",
  ".journey-head",
  ".day > li",
  "#pinboard .section-head",
  "#pinboard .board-layout",
  "#pinboard .pin-special",
  "#pinboard .pin-endnote",
  ".future-intro",
  ".ai-hero",
  ".ai-modes-heading",
  ".ai-mode-grid > article",
  ".ai-trust-strip",
  "#discover .final-card",
  ".footer-author-profile",
  ".footer-author-contacts > a",
  ".footer-grid",
].join(",");

// Match the portfolio's spring (stiffness 220, damping 15, mass 1), sampled
// into native keyframes so CSS rotations on the illustrated cards are preserved.
function springEntrance(element: HTMLElement, fromAbove: boolean): Keyframe[] {
  const feature = element.closest(".v4-feature");
  const visual = element.matches(".visual, .hero-art, #pinboard .board-layout");
  const copy = element.matches(".feature-copy, .hero-copy");
  const reverse = feature?.classList.contains("reverse");
  const side = copy ? (reverse ? 1 : -1) : reverse ? -1 : 1;
  const horizontal = visual || copy;
  const x = horizontal ? side * (visual ? 80 : 52) : 0;
  const y = (fromAbove ? -1 : 1) * (visual ? 60 : 48);
  const rotation = visual
    ? side * 6
    : element.matches(".index-group, .day > li")
      ? -5
      : 0;
  const initialScale = visual ? 0.8 : copy ? 0.96 : 0.88;
  return Array.from({ length: 61 }, (_, index) => {
    const time = (index / 60) * 1.1;
    const frequency = Math.sqrt(220 - 7.5 ** 2);
    const remaining =
      index === 60
        ? 0
        : Math.exp(-7.5 * time) *
          (Math.cos(frequency * time) +
            (7.5 / frequency) * Math.sin(frequency * time));
    return {
      offset: index / 60,
      opacity: Math.min(1, (index / 60) * 5),
      translate: `${x * remaining}px ${y * remaining}px`,
      scale: String(1 - (1 - initialScale) * remaining),
      rotate: `${rotation * remaining}deg`,
    };
  });
}

/** Replay entrances from either viewport edge without hiding server-rendered content. */
export function LandingScrollAnimations() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".landing");
    if (!root || !Element.prototype.animate) return;
    const targets = [...root.querySelectorAll<HTMLElement>(revealTargets)];
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const animations = new Map<HTMLElement, Animation>();
    const visible = new Set<HTMLElement>();
    let frame = 0;
    let disposed = false;

    function cancel(element: HTMLElement) {
      animations.get(element)?.cancel();
      animations.delete(element);
    }

    function reveal() {
      frame = 0;
      if (disposed || reduced.matches) return;
      // Measure layout boxes, not animated bounds: a spring must not trigger
      // another entrance when its translation crosses the viewport edge.
      const positions = targets.map((element) => {
        let top = -window.scrollY;
        let node: HTMLElement | null = element;
        while (node) {
          top += node.offsetTop;
          node = node.offsetParent as HTMLElement | null;
        }
        const height = element.offsetHeight;
        const overlap =
          Math.min(top + height, innerHeight - 24) - Math.max(top, 0);
        return {
          element,
          top,
          inView: height > 0 && overlap >= Math.min(height * 0.06, 80),
        };
      });
      for (const { element, top, inView } of positions) {
        if (!inView) {
          visible.delete(element);
          element.dataset.scrollVisible = "false";
          cancel(element);
          continue;
        }
        if (visible.has(element)) continue;
        visible.add(element);
        cancel(element);
        element.dataset.scrollVisible = "true";
        element.dataset.scrollEntry = String(
          Number(element.dataset.scrollEntry || 0) + 1,
        );
        if (element.contains(document.activeElement)) continue;
        const grouped = element.matches(
          ".index-group, .day > li, .footer-author-contacts > a",
        );
        const index = grouped
          ? [...element.parentElement!.children].indexOf(element)
          : 0;
        const animation = element.animate(springEntrance(element, top < 0), {
          duration: 1100,
          delay:
            Math.min(index, 4) * 120 +
            (element.matches(".visual, .hero-art") ? 120 : 0),
          easing: "linear",
          fill: "both",
        });
        animations.set(element, animation);
        animation.onfinish = () => {
          if (animations.get(element) === animation) cancel(element);
        };
      }
    }

    function schedule() {
      if (!frame && !reduced.matches && !disposed)
        frame = requestAnimationFrame(reveal);
    }

    function configure() {
      cancelAnimationFrame(frame);
      frame = 0;
      visible.clear();
      for (const element of animations.keys()) cancel(element);
      root!.dataset.scrollMotion = reduced.matches ? "reduced" : "ready";
      schedule();
    }

    let pointerBlock: HTMLElement | null = null;
    let pointerRelease: ReturnType<typeof setTimeout> | undefined;
    const onPointerDown = (event: PointerEvent) => {
      pointerBlock = (event.target as Element).closest<HTMLElement>(
        "[data-scroll-entry]",
      );
      if (pointerBlock) animations.get(pointerBlock)?.pause();
    };
    const onPointerUp = () => {
      // Keep the hit target still through mouseup/click, then restore CSS.
      clearTimeout(pointerRelease);
      pointerRelease = setTimeout(() => {
        if (pointerBlock) cancel(pointerBlock);
        pointerBlock = null;
      }, 0);
    };
    const onFocus = (event: FocusEvent) => {
      const target = (event.target as Element).closest<HTMLElement>(
        "[data-scroll-entry]",
      );
      if (target && target !== pointerBlock) cancel(target);
    };
    const resize = new ResizeObserver(schedule);
    resize.observe(root);
    for (const element of targets) resize.observe(element);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    configure();
    reduced.addEventListener("change", configure);
    root.addEventListener("focusin", onFocus);
    root.addEventListener("pointerdown", onPointerDown, true);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerUp);
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      resize.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      reduced.removeEventListener("change", configure);
      root.removeEventListener("focusin", onFocus);
      root.removeEventListener("pointerdown", onPointerDown, true);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
      clearTimeout(pointerRelease);
      for (const element of animations.keys()) cancel(element);
      delete root.dataset.scrollMotion;
      for (const element of targets) {
        delete element.dataset.scrollEntry;
        delete element.dataset.scrollVisible;
      }
    };
  }, []);
  return null;
}
