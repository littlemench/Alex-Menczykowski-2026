import { useEffect, useRef, useState } from "react";
import "./podium-merge.css";

/**
 * PodiumMerge: the IP cluster review in Podium, on one desktop screen.
 *
 *   The header stays put; the IP candidate cards scroll: › steps one card,
 *   » jumps to the end, « jumps back. Then card 2 is retained (purple) and
 *   cards 3 and 4 are merged (green), one by one. After a moment on the
 *   merged state it dissolves back to the first frame, pauses 2.5s and plays
 *   again, for as long as it's in view; resets out of view.
 *
 * Built from the 2x exports (2560 x 1360): the header, the full eight-card
 * row (from the wide export) and the highlighted cards, positioned in their
 * px via --u (1px of the export).
 */

const D = "/podium/merge";
const STRIP_X = 96; // the card row's clip edge (px): the side nav's right edge, so cards pass behind it

const STEP = 508; // one card
const END = 4211 - 2501; // the last card's outer right edge (4211) lines up with the buttons' right edge (2501)

const STEPS = [
  "rest", "nextPress", "next", "lastPress", "last", "firstPress", "first",
  "retainPress", "retained", "merge3Press", "merged3", "merge4Press", "merged4", "reset",
] as const;
type Step = (typeof STEPS)[number];
const at = (s: Step) => STEPS.indexOf(s);
const TIMELINE: [Step, number][] = [
  ["nextPress", 900], ["next", 1050], ["lastPress", 2000], ["last", 2150],
  ["firstPress", 3700], ["first", 3850], ["retainPress", 5300], ["retained", 5450],
  ["merge3Press", 6400], ["merged3", 6550], ["merge4Press", 7400], ["merged4", 7550],
  ["reset", 9050], // hold on merged, then dissolve back to the first frame
];
/** 0.8 = 20% quicker than first built; transitions scale with it */
const SPEED = 0.8;
const DISSOLVE_MS = 700;
const PAUSE_MS = 2500; // on the first frame before it plays again
const LOOP_MS = 9050 * SPEED + DISSOLVE_MS + PAUSE_MS;

// press targets (px in the export)
const BTN = {
  next: [2406, 278, 2450, 322],
  last: [2458, 278, 2502, 322],
  first: [2262, 278, 2306, 322],
  retain2: [702, 462, 914, 525],
  merge3: [1441, 462, 1653, 525],
  merge4: [1949, 462, 2161, 525],
};

function Press({ box, on }: { box: number[]; on: boolean }) {
  const [x0, y0, x1, y1] = box;
  return (
    <span
      className={`pm-press ${on ? "pm-press--on" : ""}`}
      style={{ left: `calc(var(--u) * ${x0})`, top: `calc(var(--u) * ${y0})`, width: `calc(var(--u) * ${x1 - x0})`, height: `calc(var(--u) * ${y1 - y0})` }}
    />
  );
}

export default function PodiumMerge() {
  const ref = useRef<HTMLDivElement>(null);
  const [n, setN] = useState(0);
  const [instant, setInstant] = useState(true);
  const [reduced, setReduced] = useState(false);
  const [k, setK] = useState(0.37); // 1 KOSIGN unit (1232 wide) in px

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const measure = () => setK(el.clientWidth / 1232);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    if (mq.matches) return () => ro.disconnect();
    let armed = true;
    let timers: number[] = [];
    const clear = () => timers.forEach((t) => window.clearTimeout(t));
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.intersectionRatio >= 0.6 && armed) {
            armed = false;
            clear();
            setInstant(false);
            // play, dissolve back, pause, and go again while in view
            const run = (start: number) => {
              TIMELINE.forEach(([s, ms]) => timers.push(window.setTimeout(() => setN(at(s)), start + ms * SPEED)));
              timers.push(window.setTimeout(() => setN(0), start + LOOP_MS - PAUSE_MS));
              timers.push(window.setTimeout(() => run(0), start + LOOP_MS));
            };
            timers = [];
            run(400);
          } else if (e.intersectionRatio === 0) {
            armed = true;
            clear();
            setInstant(true);
            setN(0);
          }
        }),
      { threshold: [0, 0.6] }
    );
    io.observe(el);
    return () => {
      ro.disconnect();
      io.disconnect();
      clear();
    };
  }, []);

  const from = (s: Step) => n >= at(s);
  const is = (s: Step) => n === at(s);
  const scroll = from("first") ? 0 : from("last") ? END : from("next") ? STEP : 0;
  const scrollMs = (from("first") ? 900 : from("last") ? 900 : 550) * SPEED;
  const reset = is("reset");
  const lit = (s: Step) => ({
    opacity: from(s) && !reset ? 1 : 0,
    transitionDuration: `${reset ? DISSOLVE_MS : 260 * SPEED}ms`,
  });

  return (
    <div
      ref={ref}
      className={`pm ${instant ? "pm--instant" : ""} ${reduced ? "pm--reduced" : ""}`}
      role="img"
      aria-label="Podium's IP cluster review: scrolling through the IP candidate cards, retaining one and merging two others"
      data-step={STEPS[n]}
      style={{
        borderRadius: `${20 * k}px`,
        boxShadow: `0 ${32 * k}px ${76 * k}px rgba(0, 0, 0, 0.3), 0 ${4 * k}px ${12 * k}px rgba(0, 0, 0, 0.08)`,
      }}
    >
      <img className="pm-base" src={`${D}/base.webp`} alt="" draggable={false} />
      <div className="pm-clip">
        <div
          className="pm-strip"
          style={{ transform: `translateX(calc(var(--u) * ${-scroll}))`, transitionDuration: `${scrollMs}ms` }}
        >
          <img className="pm-strip-img" src={`${D}/strip.webp`} alt="" draggable={false} />
          <img className="pm-card" src={`${D}/retained-2.webp`} alt="" draggable={false} style={{ left: `calc(var(--u) * ${668 - STRIP_X})`, ...lit("retained") }} />
          <img className="pm-card" src={`${D}/merged-3.webp`} alt="" draggable={false} style={{ left: `calc(var(--u) * ${1176 - STRIP_X})`, ...lit("merged3") }} />
          <img className="pm-card" src={`${D}/merged-4.webp`} alt="" draggable={false} style={{ left: `calc(var(--u) * ${1684 - STRIP_X})`, ...lit("merged4") }} />
        </div>
      </div>
      <Press box={BTN.next} on={is("nextPress")} />
      <Press box={BTN.last} on={is("lastPress")} />
      <Press box={BTN.first} on={is("firstPress")} />
      <Press box={BTN.retain2} on={is("retainPress")} />
      <Press box={BTN.merge3} on={is("merge3Press")} />
      <Press box={BTN.merge4} on={is("merge4Press")} />
    </div>
  );
}
