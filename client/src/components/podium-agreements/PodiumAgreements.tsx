import { useEffect, useRef, useState, type CSSProperties } from "react";
import "./podium-agreements.css";

/**
 * PodiumAgreements: creating an agreement in Podium, on one desktop screen.
 *
 *   Home: Create new opens a tray. Templated agreement is picked, Template
 *   type appears, Client admin is picked, then Create. The new agreement's
 *   General tab scrolls down and back; Rights opens Periods, which does the
 *   same; Blocks shows the empty state and Add a block opens a new block. It
 *   scrolls down to Territory definitions, and Edit definitions opens the
 *   territory tray, which scrolls through its definitions. After a moment it
 *   dissolves back to the start, pauses, and plays again while in view.
 *
 * Built from the 2x exports (3024 wide; the frame is the home screen's
 * 3024 x 1892). Positions are their px via --u; the webps are 80% scale.
 * The product sidenav, page header and tabs (and the Rights sub-navigation)
 * stay pinned while the page body scrolls behind them.
 */

const D = "/podium/agreements";
const H = 1892;
const PAGES = { general: 5430, periods: 2522, blocks: 6334 };
const BLOCKS_SCROLL = 2610; // brings Territory definitions to the bottom of the frame
const TERR = { x: 1688, w: 1336, body: 2800, foot: 184 };
const TRAY = { x: 1778, w: 1246 };

const STEPS = [
  "rest", "cnPress", "tray", "t1Press", "t1", "t2", "t3Press", "t3", "crPress",
  "general", "gDown", "gUp", "rightsPress", "periods", "pDown", "pUp", "blocksPress", "empty",
  "addPress", "blocks", "bDown", "editPress", "terr", "tDown", "reset",
] as const;
type Step = (typeof STEPS)[number];
const at = (s: Step) => STEPS.indexOf(s);

const SPEED = 0.9; // all timings, relative to the first cut
const T = (ms: number) => Math.round(ms * SPEED);
const TIMELINE_RAW: [Step, number][] = [
  ["cnPress", 900], ["tray", 1050], ["t1Press", 2000], ["t1", 2150], ["t2", 2700], ["t3Press", 3500], ["t3", 3650],
  ["crPress", 4400], ["general", 4550], ["gDown", 5400], ["gUp", 7600],
  ["rightsPress", 9300], ["periods", 9450], ["pDown", 10300], ["pUp", 11500],
  ["blocksPress", 12600], ["empty", 12750], ["addPress", 13900], ["blocks", 14050], ["bDown", 14900],
  ["editPress", 17000], ["terr", 17150], ["tDown", 18300], ["reset", 21300],
];
const TIMELINE: [Step, number][] = TIMELINE_RAW.map(([s, ms]) => [s, T(ms)]);
const DISSOLVE_MS = 700;
const PAUSE_MS = 2500;
const LOOP_MS = T(21300) + DISSOLVE_MS + PAUSE_MS;
const HEAD = 355; // page header + tabs, pinned while the body scrolls under it
const SUB = { x: 96, w: 504 }; // the Rights sub-navigation, pinned too

const u = (n: number) => `calc(var(--u) * ${n})`;
const box = (x: number, y: number, w: number, h: number): CSSProperties => ({ left: u(x), top: u(y), width: u(w), height: u(h) });

function Press({ b, on, round = 14 }: { b: number[]; on: boolean; round?: number }) {
  const [x0, y0, x1, y1] = b;
  return <span className={`pagr-press ${on ? "pagr-press--on" : ""}`} style={{ ...box(x0, y0, x1 - x0, y1 - y0), borderRadius: u(round) }} />;
}

export default function PodiumAgreements() {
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

  // a page taller than the frame, scrolled by `y` over `ms`
  const page = (h: number, y: number, ms: number): CSSProperties => ({ height: u(h), transform: `translateY(${u(-y)})`, transitionDuration: `${T(ms)}ms` });
  const gY = from("gUp") ? 0 : from("gDown") ? PAGES.general - H : 0;
  const pY = from("pUp") ? 0 : from("pDown") ? PAGES.periods - H : 0;
  const bY = from("bDown") ? BLOCKS_SCROLL : 0;
  const tY = from("tDown") ? TERR.body - (H - TERR.foot) : 0;
  const head = (k: string) => <img className="pagr-abs" src={`${D}/${k}-head.webp`} alt="" draggable={false} style={{ ...box(96, 0, 2928, HEAD), zIndex: 3 }} />;
  const sub = (k: string) => <img className="pagr-abs" src={`${D}/${k}-sub.webp`} alt="" draggable={false} style={{ ...box(SUB.x, HEAD, SUB.w, H - HEAD), zIndex: 3 }} />;
  const sidebar = <img className="pagr-abs" src={`${D}/sidebar.webp`} alt="" draggable={false} style={{ ...box(0, 0, 96, H), zIndex: 4 }} />; // product sidenav, pinned, with Agreements selected

  return (
    <div
      ref={ref}
      className={`pagr ${instant ? "pagr--instant" : ""} ${reduced ? "pagr--reduced" : ""}`}
      role="img"
      aria-label="Creating an agreement in Podium: choosing a template, moving through its rights, and adding territory definitions to a block"
      data-step={STEPS[n]}
      style={{
        borderRadius: `${20 * k}px`,
        boxShadow: `0 ${32 * k}px ${76 * k}px rgba(0, 0, 0, 0.3), 0 ${4 * k}px ${12 * k}px rgba(0, 0, 0, 0.08)`,
      }}
    >
      {/* home + create tray */}
      <div className="pagr-layer">
        <img className="pagr-abs" src={`${D}/home.webp`} alt="" draggable={false} style={box(0, 0, 3024, H)} />
        {sidebar}
        <Press b={[2658, 64, 2894, 135]} on={is("cnPress")} round={16} />
        <span className="pagr-scrim" style={{ ...show("tray"), zIndex: 7 }} />
        <div className="pagr-tray" style={{ ...box(TRAY.x, 0, TRAY.w, H), zIndex: 8, transform: from("tray") ? "none" : "translateX(105%)" }}>
          <img className="pagr-abs" src={`${D}/tray0.webp`} alt="" draggable={false} style={box(0, 0, TRAY.w, H)} />
          {(["t1", "t2", "t3"] as Step[]).map((s, i) => (
            <img key={s} className="pagr-abs pagr-fade" src={`${D}/tray${i + 1}.webp`} alt="" draggable={false} style={{ ...box(0, 0, TRAY.w, H), opacity: from(s) ? 1 : 0 }} />
          ))}
          <Press b={[48, 564, 1198, 690]} on={is("t1Press")} round={12} />
          <Press b={[48, 992, 1198, 1118]} on={is("t3Press")} round={12} />
          <Press b={[1025, 1771, 1198, 1843]} on={is("crPress")} round={14} />
        </div>
      </div>

      {/* new agreement: General */}
      <div className="pagr-layer" style={show("general")}>
        <div className="pagr-page" style={page(PAGES.general, gY, from("gUp") ? 1500 : 1900)}>
          <img className="pagr-abs" src={`${D}/general.webp`} alt="" draggable={false} style={box(0, 0, 3024, PAGES.general)} />
        </div>
        {head("general")}
        <Press b={[450, 285, 595, 352]} on={is("rightsPress")} round={10} />
        {sidebar}
      </div>

      {/* Rights: Periods */}
      <div className="pagr-layer" style={show("periods")}>
        <div className="pagr-page" style={page(PAGES.periods, pY, 800)}>
          <img className="pagr-abs" src={`${D}/periods.webp`} alt="" draggable={false} style={box(0, 0, 3024, PAGES.periods)} />
        </div>
        {head("periods")}
        {sub("periods")}
        <Press b={[120, 506, 570, 570]} on={is("blocksPress")} round={12} />
        {sidebar}
      </div>

      {/* Blocks: empty */}
      <div className="pagr-layer" style={show("empty")}>
        <img className="pagr-abs" src={`${D}/blocks-empty.webp`} alt="" draggable={false} style={box(0, 0, 3024, H)} />
        {sidebar}
        <Press b={[1343, 632, 1588, 703]} on={is("addPress")} round={16} />
      </div>

      {/* Blocks: new block, then the territory tray */}
      <div className="pagr-layer" style={show("blocks")}>
        <div className="pagr-page" style={page(PAGES.blocks, bY, 1700)}>
          <img className="pagr-abs" src={`${D}/blocks.webp`} alt="" draggable={false} style={box(0, 0, 3024, PAGES.blocks)} />
          <Press b={[1974, 3999, 2262, 4068]} on={is("editPress")} round={14} />
        </div>
        {head("blocks")}
        {sub("blocks")}
        {sidebar}
        <span className="pagr-scrim" style={{ opacity: from("terr") ? 1 : 0, zIndex: 7 }} />
        <div className="pagr-tray" style={{ ...box(TERR.x, 0, TERR.w, H), zIndex: 8, transform: from("terr") ? "none" : "translateX(105%)" }}>
          <div className="pagr-page" style={page(TERR.body, tY, 1500)}>
            <img className="pagr-abs" src={`${D}/terr-body.webp`} alt="" draggable={false} style={box(0, 0, TERR.w, TERR.body)} />
          </div>
          <img className="pagr-abs" src={`${D}/terr-foot.webp`} alt="" draggable={false} style={box(0, H - TERR.foot, TERR.w, TERR.foot)} />
        </div>
      </div>
    </div>
  );
}
