import { useEffect, useRef, useState, type ReactNode, type PointerEvent as RPointerEvent } from "react";
import { Link } from "wouter";

/**
 * AnimatedThumbnail — the shared shell for every project thumbnail.
 *
 * Owns everything that is the same for all thumbnails:
 *   - white, 2px radius, content centred with `padY` (30px) above and below;
 *     the card's height follows the animation's own height
 *   - links through to the project (internal route, external URL, or none)
 *   - decides WHEN the animation is active:
 *       desktop (fine pointer + hover): while the card is hovered or focused
 *       touch: when the card is >= 60% in view, for `holdMs`, then off again;
 *              replays each time it re-enters the viewport
 *   - honours prefers-reduced-motion (no auto-play on scroll)
 *   - desktop: a small white tooltip with the project's name follows the
 *     cursor, easing after it with a slight lag (snaps with reduced motion)
 *
 * Each project's animation is a child that only has to animate between
 * `active === false` (rest state, which must work as a still thumbnail) and
 * `active === true`.
 *
 *   <AnimatedThumbnail href="/play/kobalt25" label="Kobalt25">
 *     {({ active }) => <MyAnimation active={active} />}
 *   </AnimatedThumbnail>
 */

export interface ThumbnailState {
  /** play the animation (true) or return to rest (false) */
  active: boolean;
  /** user prefers reduced motion: jump between states, don't tween */
  reducedMotion: boolean;
}

export interface AnimatedThumbnailProps {
  /** internal route (e.g. "/play/kobalt25") or absolute URL for external projects */
  href?: string;
  /** accessible name for the card */
  label: string;
  /** text in the cursor tooltip on desktop; defaults to `label`, false hides it */
  tooltip?: string | false;
  /** greyed out, not clickable, never animates (projects not yet live) */
  disabled?: boolean;
  /**
   * touch behaviour: "peek" plays for `holdMs` each time the card scrolls into
   * view; "whileVisible" stays active for as long as the card is on screen
   * (better for looping video)
   */
  touchMode?: "peek" | "whileVisible";
  /** touch "peek": how long the animation stays active after scrolling into view */
  holdMs?: number;
  /** touch: fraction of the card that must be visible to trigger */
  threshold?: number;
  /** white space above and below the animation, in px; the card's height is
   *  the animation's own height plus this, top and bottom */
  padY?: number;
  className?: string;
  children: (state: ThumbnailState) => ReactNode;
}

function useMedia(query: string): boolean {
  const [match, setMatch] = useState(
    () => typeof window !== "undefined" && window.matchMedia(query).matches
  );
  useEffect(() => {
    const mq = window.matchMedia(query);
    const on = () => setMatch(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, [query]);
  return match;
}

export default function AnimatedThumbnail({
  href,
  label,
  tooltip,
  disabled = false,
  touchMode = "peek",
  holdMs = 1400,
  threshold = 0.6,
  padY = 30,
  className = "",
  children,
}: AnimatedThumbnailProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);
  const canHover = useMedia("(hover: hover) and (pointer: fine)");
  const reducedMotion = useMedia("(prefers-reduced-motion: reduce)");

  // touch: play when the card scrolls into view
  useEffect(() => {
    const el = ref.current;
    if (!el || canHover || disabled || reducedMotion) return undefined;
    let armed = true;
    let hold = 0;
    let delay = 0;
    const exit = touchMode === "whileVisible" ? 0.25 : 0;
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.intersectionRatio >= threshold && armed) {
            armed = false;
            delay = window.setTimeout(() => {
              setActive(true);
              if (touchMode === "peek") {
                hold = window.setTimeout(() => setActive(false), holdMs);
              }
            }, 150);
          } else if (e.intersectionRatio <= exit) {
            armed = true;
            window.clearTimeout(delay);
            if (touchMode === "whileVisible") setActive(false);
          }
        }),
      { threshold: [0, exit, threshold] }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      window.clearTimeout(hold);
      window.clearTimeout(delay);
    };
  }, [canHover, disabled, reducedMotion, touchMode, holdMs, threshold]);

  // cursor tooltip (desktop): eases toward the pointer each frame
  const tipText = tooltip === false ? null : tooltip ?? label;
  const showTip = canHover && !disabled && !!tipText;
  const tipRef = useRef<HTMLSpanElement>(null);
  const [tipOn, setTipOn] = useState(false);
  const target = useRef({ x: 0, y: 0 });
  const pos = useRef({ x: 0, y: 0 });
  const raf = useRef(0);
  const place = () => {
    const t = tipRef.current;
    if (t) t.style.transform = `translate3d(${pos.current.x}px, ${pos.current.y}px, 0)`;
  };
  const follow = () => {
    const ease = reducedMotion ? 1 : 0.16; // lower = more lag
    pos.current.x += (target.current.x - pos.current.x) * ease;
    pos.current.y += (target.current.y - pos.current.y) * ease;
    place();
    const still = Math.abs(target.current.x - pos.current.x) < 0.1 && Math.abs(target.current.y - pos.current.y) < 0.1;
    raf.current = still ? 0 : requestAnimationFrame(follow);
  };
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  const aim = (e: RPointerEvent<HTMLElement>, snap = false) => {
    const r = e.currentTarget.getBoundingClientRect();
    target.current = { x: e.clientX - r.left + 14, y: e.clientY - r.top + 18 };
    if (snap) {
      pos.current = { ...target.current };
      place();
    }
    if (!raf.current) raf.current = requestAnimationFrame(follow);
  };

  const hoverHandlers =
    canHover && !disabled
      ? {
          onPointerEnter: (e: RPointerEvent<HTMLElement>) => {
            setActive(true);
            if (showTip) {
              aim(e, true);
              setTipOn(true);
            }
          },
          onPointerMove: (e: RPointerEvent<HTMLElement>) => showTip && aim(e),
          onPointerLeave: () => {
            setActive(false);
            setTipOn(false);
          },
          onFocus: () => setActive(true),
          onBlur: () => setActive(false),
        }
      : {};

  const tip = showTip ? (
    <span
      ref={tipRef}
      aria-hidden="true"
      className="pointer-events-none absolute left-0 top-0 z-50 whitespace-nowrap rounded-md bg-white px-3 py-1.5 text-[#1a1a1a]"
      style={{
        opacity: tipOn ? 1 : 0,
        transition: "opacity 160ms ease",
        boxShadow: "0 6px 20px rgba(0, 0, 0, 0.12), 0 1px 3px rgba(0, 0, 0, 0.08)",
        willChange: "transform",
      }}
    >
      {tipText}
    </span>
  ) : null;

  const face = (
    <div
      ref={ref}
      className="w-full rounded-[2px] bg-white flex items-center justify-center"
      style={{ paddingBlock: `${padY}px` }}
    >
      {children({ active: disabled ? false : active, reducedMotion })}
    </div>
  );

  const cardClass = `relative block group ${className}`;

  if (disabled || !href) {
    return (
      <div
        className={`${cardClass} ${disabled ? "opacity-60 cursor-not-allowed" : ""}`}
        aria-label={label}
        role="img"
      >
        {face}
      </div>
    );
  }

  if (/^https?:\/\//.test(href)) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={cardClass}
        aria-label={label}
        {...hoverHandlers}
      >
        {face}
        {tip}
      </a>
    );
  }

  return (
    <Link href={href} className={cardClass} aria-label={label} {...hoverHandlers}>
      {face}
      {tip}
    </Link>
  );
}
