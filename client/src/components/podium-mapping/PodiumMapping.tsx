import { useEffect, useRef, useState, type CSSProperties } from "react";
import "./podium-mapping.css";

/**
 * PodiumMapping: Podium's work mapping, on one desktop screen.
 *
 *   Works: Include is pressed on three work candidates, one by one (each
 *   turns purple), then Writer Mapping is pressed and the writers screen
 *   dissolves in. The page scrolls down to Unmapped writers and three writers
 *   are dragged up into the Mapped writers swimlanes: each card lifts (bigger
 *   shadow, slight tilt), glides up while its slot lights up, and drops in.
 *   The page scrolls back up and one more writer is selected. After a moment
 *   it dissolves back to the start, pauses, and plays again while in view.
 *
 * Built from the 2x exports (2220 wide); the frame is 16:9 (2220 x 1249) and
 * the writers page scrolls within it. Positions are export px via --u. As a
 * writer leaves Unmapped writers, an empty Unmap writer slot is left behind.
 */

const D = "/podium/mapping";
const W = 2220;
const H = 1249; // 16:9
const PAGE = 2014; // the writers page
const SCROLL = PAGE - H; // down to the bottom of Unmapped writers
const SCROLL_UP = 300;
const CARD = { w: 482, h: 143 }; // writer card crop (2px margin round the card)

type Drag = { from: [number, number]; to: [number, number] };
const DRAGS: Drag[] = [
  { from: [174, 1618], to: [682, 1166] }, // unmapped 1 -> row 3, slot 2
  { from: [1190, 1618], to: [1190, 790] }, // unmapped 2 -> row 1, slot 3
  { from: [174, 1782], to: [682, 978] }, // unmapped 3 -> row 2, slot 2 (selected)
];

const STEPS = [
  "rest", "inc1Press", "inc1", "inc2Press", "inc2", "inc3Press", "inc3", "wmPress", "writers",
  "scrollDown",
  "aLift", "aMove", "aDrop", "bLift", "bMove", "bDrop", "cLift", "cMove", "cDrop", "cSelected",
  "scrollUp", "radioPress", "radio", "reset",
] as const;
type Step = (typeof STEPS)[number];
const at = (s: Step) => STEPS.indexOf(s);

const TIMELINE: [Step, number][] = [
  ["inc1Press", 700], ["inc1", 850], ["inc2Press", 1350], ["inc2", 1500], ["inc3Press", 2000], ["inc3", 2150],
  ["wmPress", 2900], ["writers", 3050], ["scrollDown", 3900],
  ["aLift", 4900], ["aMove", 5150], ["aDrop", 5950],
  ["bLift", 6400], ["bMove", 6650], ["bDrop", 7450],
  ["cLift", 7900], ["cMove", 8150], ["cDrop", 8950], ["cSelected", 9200],
  ["scrollUp", 9900], ["radioPress", 10900], ["radio", 11050], ["reset", 12600],
];
const DISSOLVE_MS = 700;
const PAUSE_MS = 2500;
const LOOP_MS = 12600 + DISSOLVE_MS + PAUSE_MS;

const u = (n: number) => `calc(var(--u) * ${n})`;
const box = (x: number, y: number, w: number, h: number): CSSProperties => ({ left: u(x), top: u(y), width: u(w), height: u(h) });

function Press({ b, on, round = 12 }: { b: number[]; on: boolean; round?: number }) {
  const [x0, y0, x1, y1] = b;
  return <span className={`pmap-press ${on ? "pmap-press--on" : ""}`} style={{ ...box(x0, y0, x1 - x0, y1 - y0), borderRadius: u(round) }} />;
}

export default function PodiumMapping() {
  const ref = useRef<HTMLDivElement>(null);
  const [n, setN] = useState(0);
  const [instant, setInstant] = useState(true);
  const [reduced, setReduced] = useState(false);
  const [k, setK] = useState(0.37);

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
    const run = (start: number) => {
      TIMELINE.forEach(([s, ms]) => timers.push(window.setTimeout(() => setN(at(s)), start + ms)));
      timers.push(window.setTimeout(() => { setInstant(true); setN(0); }, start + LOOP_MS - PAUSE_MS));
      timers.push(window.setTimeout(() => setInstant(false), start + LOOP_MS - PAUSE_MS + 50));
      timers.push(window.setTimeout(() => run(0), start + LOOP_MS));
    };
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.intersectionRatio >= 0.6 && armed) {
            armed = false;
            clear();
            timers = [];
            setInstant(false);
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
  const reset = is("reset");
  const show = (s: Step): CSSProperties => ({ opacity: from(s) && !reset ? 1 : 0 });
  // back up far enough to see all three mapped rows (the frame is 16:9)
  const scroll = from("scrollUp") ? SCROLL_UP : from("scrollDown") ? SCROLL : 0;

  // each dragged card: rest -> lifted -> carried to its slot -> dropped
  const dragStyle = (d: Drag, i: number): CSSProperties => {
    const p = ["a", "b", "c"][i];
    const lift = from(`${p}Lift` as Step);
    const move = from(`${p}Move` as Step);
    const drop = from(`${p}Drop` as Step);
    const dx = move ? d.to[0] - d.from[0] : 0;
    const dy = move ? d.to[1] - d.from[1] : 0;
    const up = lift && !drop;
    return {
      ...box(d.from[0], d.from[1], CARD.w, CARD.h),
      transform: `translate(${u(dx)}, ${u(dy)}) scale(${up ? 1.04 : 1}) rotate(${up ? (move ? -1.2 : -2.5) : 0}deg)`,
      transitionDuration: move && !drop ? "780ms" : "220ms",
      zIndex: up ? 5 : 2,
      boxShadow: up ? `0 ${u(30)} ${u(60)} rgba(20, 20, 60, 0.22), 0 ${u(6)} ${u(14)} rgba(20, 20, 60, 0.1)` : "none",
    };
  };
  const slotLit = (i: number) => {
    const p = ["a", "b", "c"][i];
    return from(`${p}Move` as Step) && !from(`${p}Drop` as Step);
  };

  return (
    <div
      ref={ref}
      className={`pmap ${instant ? "pmap--instant" : ""} ${reduced ? "pmap--reduced" : ""}`}
      role="img"
      aria-label="Podium's work mapping: selecting three versions of a song, then dragging unmapped writers into shared writer lanes"
      data-step={STEPS[n]}
      style={{
        borderRadius: `${20 * k}px`,
        boxShadow: `0 ${32 * k}px ${76 * k}px rgba(0, 0, 0, 0.3), 0 ${4 * k}px ${12 * k}px rgba(0, 0, 0, 0.08)`,
      }}
    >
      {/* works */}
      <div className="pmap-layer">
        <img className="pmap-full" src={`${D}/works.webp`} alt="" draggable={false} />
        {[0, 1, 2].map((i) => (
          <img key={i} className="pmap-abs pmap-fade" src={`${D}/work-sel-${i + 1}.webp`} alt="" draggable={false}
            style={{ ...box(168 + 508 * i, 436, 494, H - 436), ...show(`inc${i + 1}` as Step) }} />
        ))}
        <img className="pmap-abs pmap-fade" src={`${D}/btn-writer-mapping.webp`} alt="" draggable={false} style={{ ...box(1875, 272, 307, 80), ...show("inc1") }} />
        {[0, 1, 2].map((i) => (
          <Press key={i} b={[186 + 508 * i, 556, 644 + 508 * i, 620]} on={is(`inc${i + 1}Press` as Step)} />
        ))}
        <Press b={[1883, 280, 2174, 344]} on={is("wmPress")} />
      </div>

      {/* writers: dissolves in over the works */}
      <div className="pmap-layer pmap-writers" style={{ opacity: from("writers") && !reset ? 1 : 0 }}>
        <div className="pmap-page" style={{ transform: `translateY(${u(-scroll)})` }}>
          <img className="pmap-abs" src={`${D}/writers.webp`} alt="" draggable={false} style={box(0, 0, W, PAGE)} />
          {DRAGS.map((d, i) => (
            <img key={`gap${i}`} className="pmap-abs" src={`${D}/unmap-slot.webp`} alt="" draggable={false} style={{ ...box(d.from[0], d.from[1], CARD.w, CARD.h), zIndex: 1 }} />
          ))}
          {DRAGS.map((d, i) => (
            <span key={`slot${i}`} className={`pmap-slot ${slotLit(i) ? "pmap-slot--lit" : ""}`} style={box(d.to[0] + 2, d.to[1] + 2, 478, 140)} />
          ))}
          <img className="pmap-abs pmap-fade" src={`${D}/writer-card-purple-3.webp`} alt="" draggable={false} style={{ ...box(174, 1166, CARD.w, CARD.h), opacity: from("radio") ? 1 : 0, zIndex: 3 }} />
          <Press b={[190, 1183, 218, 1211]} on={is("radioPress")} round={14} />
          {DRAGS.map((d, i) => (
            <span key={`card${i}`} className="pmap-drag" style={dragStyle(d, i)}>
              <img src={`${D}/writer-card.webp`} alt="" draggable={false} />
              {i === 2 && <img className="pmap-fade" src={`${D}/writer-card-purple-2.webp`} alt="" draggable={false} style={{ opacity: from("cSelected") ? 1 : 0 }} />}
            </span>
          ))}
        </div>
        <img className="pmap-abs" src={`${D}/sidebar.webp`} alt="" draggable={false} style={{ ...box(0, 0, 96, H), zIndex: 10 }} />
      </div>
    </div>
  );
}
