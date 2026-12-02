import { useEffect, useRef, useState } from "react";
import "./podium-glitch.css";

/**
 * PodiumGlitch: Podium Platform thumbnail.
 *
 * The Podium wordmark flickers between its Kobalt (K /) and amra (orb /)
 * versions like a TV with a bad signal, over a soft drifting gradient.
 *   rest:    the Kobalt version, with a rare, brief glitch now and then
 *   active:  repeated bursts of flicker between the two, with short calm holds
 *   reduced motion: no flicker or drift; active simply shows the amra version
 *
 * A glitch frame swaps the logo and adds a little horizontal jitter, a faint
 * red/cyan split and one or two torn horizontal slices.
 */

const LOGOS = { k: "/podium/logo-kobalt.png", a: "/podium/logo-amra.png" } as const;
type Which = keyof typeof LOGOS;

interface Frame {
  which: Which;
  glitch: boolean;
  dx: number; // jitter, % of logo width
  split: number; // red/cyan offset, % of logo width
  slices: { top: number; height: number; dx: number }[]; // % of logo height / width
}

const CALM = (which: Which): Frame => ({ which, glitch: false, dx: 0, split: 0, slices: [] });
const rand = (a: number, b: number) => a + Math.random() * (b - a);

function glitchFrame(which: Which): Frame {
  const n = Math.random() < 0.5 ? 1 : 2;
  return {
    which,
    glitch: true,
    dx: rand(-1.2, 1.2),
    split: rand(0.4, 1.1) * (Math.random() < 0.5 ? -1 : 1),
    slices: Array.from({ length: n }, () => ({ top: rand(5, 85), height: rand(4, 14), dx: rand(-4, 4) })),
  };
}

export interface PodiumGlitchProps {
  active: boolean;
  reducedMotion?: boolean;
}

export default function PodiumGlitch({ active, reducedMotion = false }: PodiumGlitchProps) {
  const [frame, setFrame] = useState<Frame>(CALM("k"));
  const rootRef = useRef<HTMLDivElement>(null);

  // the flicker: a chain of timeouts, rebuilt whenever active changes
  useEffect(() => {
    if (reducedMotion) {
      setFrame(CALM(active ? "a" : "k"));
      return undefined;
    }
    let timer = 0;
    let cancelled = false;
    let current: Which = "k"; // rest is always the Kobalt version
    const later = (ms: number, fn: () => void) => {
      timer = window.setTimeout(() => !cancelled && fn(), ms);
    };

    // a burst: 4-8 quick glitch frames, ending on `end`
    const burst = (end: Which, then: () => void) => {
      const steps = Math.round(rand(4, 8));
      let i = 0;
      const step = () => {
        if (i < steps) {
          const which: Which = Math.random() < 0.5 ? "k" : "a";
          setFrame(glitchFrame(which));
          i += 1;
          later(rand(35, 80), step);
        } else {
          current = end;
          setFrame(CALM(end));
          then();
        }
      };
      step();
    };

    if (active) {
      // keep flickering: burst across to the other logo, hold, repeat
      const loop = () => {
        const next: Which = current === "k" ? "a" : "k";
        burst(next, () => later(rand(550, 1100), loop));
      };
      later(60, loop);
    } else {
      // at rest: settle on Kobalt, with a rare short glitch that lands back on it
      current = "k";
      setFrame(CALM("k"));
      const idle = () => later(rand(4500, 9000), () => burst("k", idle));
      idle();
    }
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [active, reducedMotion]);

  // gradient drift: a little quicker while active
  useEffect(() => {
    const el = rootRef.current;
    if (!el || reducedMotion) return;
    el.querySelectorAll<HTMLElement>(".pg-blob").forEach((b) =>
      b.getAnimations().forEach((a) => {
        a.playbackRate = active ? 2.2 : 1;
      })
    );
  }, [active, reducedMotion]);

  const src = LOGOS[frame.which];
  return (
    <div ref={rootRef} className={`pg ${reducedMotion ? "pg--reduced" : ""}`} data-active={active} data-logo={frame.which}>
      <div className="pg-bg" aria-hidden="true">
        <span className="pg-blob pg-blob--1" />
        <span className="pg-blob pg-blob--2" />
        <span className="pg-blob pg-blob--3" />
        <span className="pg-blob pg-blob--4" />
        <span className="pg-blob pg-blob--5" />
        <span className="pg-grain" />
      </div>

      <div className="pg-logo" role="img" aria-label="Podium" style={{ transform: `translateX(${frame.dx}%)` }}>
        {frame.glitch && (
          <>
            <span className="pg-ghost pg-ghost--r" style={{ maskImage: `url(${src})`, WebkitMaskImage: `url(${src})`, transform: `translateX(${frame.split}%)` }} />
            <span className="pg-ghost pg-ghost--c" style={{ maskImage: `url(${src})`, WebkitMaskImage: `url(${src})`, transform: `translateX(${-frame.split}%)` }} />
          </>
        )}
        <img className="pg-img" src={src} alt="" draggable={false} />
        {frame.slices.map((s, i) => (
          <img
            key={i}
            className="pg-img pg-slice"
            src={LOGOS[frame.which === "k" ? "a" : "k"]}
            alt=""
            draggable={false}
            style={{ clipPath: `inset(${s.top}% 0 ${Math.max(0, 100 - s.top - s.height)}% 0)`, transform: `translateX(${s.dx}%)` }}
          />
        ))}
        {frame.glitch && <span className="pg-scan" style={{ top: `${frame.slices[0]?.top ?? 50}%` }} />}
      </div>
      {/* preload the other logo so the first swap doesn't blink */}
      <img src={LOGOS.a} alt="" hidden />
    </div>
  );
}
