import { useEffect, useState } from "react";
import PhoneFrame from "@/components/phone-frame/PhoneFrame";
import { AppPage, Crop, Press, SCREEN, px } from "./parts";
import RUNS from "./review-gif-runs.json";

/**
 * ReviewFlowGif: a variant of ReviewFlow for exporting as a GIF (not used on
 * the site). Opens on Home, the Paste Spotify links overlay appears, Try it
 * out opens Song submission, the link types in, Submit link lights up and is
 * pressed, then the review plays exactly as in ReviewFlow. Loops: holds on
 * 10 songs submitted, then dissolves back to Home.
 */

const G = (k: string) => `/kosign/review-gif/${k}.webp`;
const DIR = "/kosign/review";
const img = (k: string) => `${DIR}/${k}.webp`;

const STEPS = [
  "rest", "overlay", "tryPress", "subUp", "focus", "typing", "btnOn", "linkPress", "sheetUp", "tick1Press", "tick1", "tick2Press", "tick2",
  "trashPress", "trashArmed", "wobble", "trashPress2", "rowOut", "closeUp", "skip",
  "split1Press", "split1", "split2Press", "split2", "submitPress", "song2", "remember",
  "rememberPress", "submitted", "rings", "reset",
] as const;
type Step = (typeof STEPS)[number];
const at = (s: Step) => STEPS.indexOf(s);

const SHIFT = 4950; // the review starts this much later than in ReviewFlow
const REVIEW: [Step, number][] = [
  ["sheetUp", 950], ["tick1Press", 1800], ["tick1", 2000],
  ["tick2Press", 2550], ["tick2", 2750], ["trashPress", 3400], ["trashArmed", 3600],
  ["wobble", 4000], ["trashPress2", 4900], ["rowOut", 5100], ["closeUp", 5300],
  ["skip", 5900], ["split1Press", 6400], ["split1", 6600], ["split2Press", 7150],
  ["split2", 7350], ["submitPress", 8100], ["song2", 8350], ["remember", 9300],
  ["rememberPress", 10400], ["submitted", 10650], ["rings", 10900],
];
export const TYPE_START = 3300;
export const CHAR_MS = 55;
export const TIMELINE: [Step, number][] = [
  ["overlay", 900], ["tryPress", 2300], ["subUp", 2450], ["focus", 2950], ["typing", TYPE_START],
  ["btnOn", TYPE_START + RUNS.length * CHAR_MS + 150], ["linkPress", 5700],
  ...REVIEW.map(([st, ms]): [Step, number] => [st, ms + SHIFT]),
  ["reset", 10900 + SHIFT + 1200 + 2500],
];
export const LOOP_MS = 10900 + SHIFT + 1200 + 2500 + 600;

// rows of the co-writer list, 1x px
const ROW1: [number, number] = [411, 463];
const ROW2: [number, number] = [475, 527];
const ROW3: [number, number] = [539, 591];
const CLOSE_UP = ROW3[1] - ROW3[0] + 12; // the row plus the gap below it

// rings measured from 3.2: radius and white opacity (as Portal's submitted)
const RINGS: [number, number][] = [[44.75, 0.3], [54.5, 0.19], [64.5, 0.1], [75, 0.07]];
const RING_STAGGER_MS = 105;

function ReviewPhone({ n, typed, instant }: { n: number; typed: number; instant: boolean }) {
  const from = (s: Step) => n >= at(s);
  const is = (s: Step) => n === at(s);
  const show = (s: Step) => ({ opacity: from(s) ? 1 : 0 });
  const row = (src: string, [y0, y1]: [number, number], on: Step) => (
    <Crop src={src} box={[0, y0, 390, y1]} style={{ ...show(on), transition: "opacity 230ms ease" }} />
  );
  const ringsOn = from("rings");

  return (
    <PhoneFrame screenAspect={SCREEN}>
      <div className={`ko-screen ${instant ? "ko-instant" : ""}`}>
        {/* Home, then the Paste Spotify links overlay */}
        <AppPage src={G("home")} bg="#fff" style={{ zIndex: 1 }}>
          <span className="kg-abs" style={{ left: 0, top: 0, width: "100%", height: px(900), background: "rgba(0,0,0,0.6)", opacity: from("overlay") ? 1 : 0, transition: "opacity 260ms ease" }} />
          <img
            className="kg-abs"
            src={G("modal")}
            alt=""
            draggable={false}
            style={{
              left: px(48), top: px(204), width: px(295), height: px(351),
              opacity: from("overlay") ? 1 : 0,
              transform: from("overlay") ? "none" : "scale(0.94)",
              transition: "opacity 260ms ease, transform 360ms cubic-bezier(0.32, 0.72, 0, 1)",
            }}
          />
          <img className="kg-abs" src={G("x")} alt="" draggable={false} style={{ left: px(173), top: px(588), width: px(45), height: px(44), opacity: from("overlay") ? 1 : 0, transition: "opacity 260ms ease 120ms" }} />
          <Press box={[64, 439, 327, 479]} on={is("tryPress")} radius={20} />
        </AppPage>

        {/* Song submission rises; the link types in */}
        <div className="ko-page ko-sheet" style={{ zIndex: 2, transform: from("subUp") ? "translateY(0)" : "translateY(100%)" }}>
          <AppPage src={G("sub-empty")} h={974} style={{ zIndex: 1, filter: from("sheetUp") ? "brightness(0.85)" : "none" }}>
            <img className="kg-abs" src={G("field-on")} alt="" draggable={false} style={{ left: px(39), top: px(389), width: px(312), height: px(50), ...show("typing"), transition: "opacity 160ms ease" }} />
            <span className="kg-abs" style={{ left: px(56), top: px(400), width: px(typed ? RUNS[typed - 1] : 0), height: px(28), overflow: "hidden" }}>
              <img src={G("field-text")} alt="" draggable={false} style={{ position: "absolute", left: 0, top: 0, width: px(252), height: px(28), maxWidth: "none" }} />
            </span>
            <span
              className={`kg-abs kg-caret ${from("typing") && !from("btnOn") ? "kg-caret--solid" : ""}`}
              style={{ left: px(57 + (typed ? RUNS[typed - 1] : 0)), top: px(404), width: px(1.6), height: px(20), opacity: from("focus") && !from("linkPress") ? 1 : 0 }}
            />
            <img className="kg-abs" src={G("btn-on")} alt="" draggable={false} style={{ left: px(39), top: px(461), width: px(312), height: px(52), ...show("btnOn"), transition: "opacity 200ms ease" }} />
            <Press box={[40, 462, 350, 512]} on={is("linkPress")} radius={25} />
          </AppPage>
        </div>

        {/* Review: rises from the bottom */}
        <div className="ko-page ko-sheet" style={{ zIndex: 3, transform: from("sheetUp") ? "translateY(0)" : "translateY(100%)" }}>
          <AppPage src={img("s2-1")} style={{ zIndex: 1 }}>
            {/* approve two co-writers: ticks become Add split */}
            <Press box={[252, 417, 292, 457]} on={is("tick1Press")} />
            {row(img("s2-2"), ROW1, "tick1")}
            <Press box={[252, 481, 292, 521]} on={is("tick2Press")} />
            {row(img("s2-2"), ROW2, "tick2")}

            {/* remove the third: card behind the row, for when it goes */}
            <img
              className="ko-strip"
              src={img("card-strip")}
              alt=""
              draggable={false}
              style={{ top: px(ROW3[0]), height: px(ROW3[1] - ROW3[0]), ...show("trashArmed") }}
            />
            <Press box={[300, 545, 340, 585]} on={is("trashPress")} />
            <span
              className="ko-row-red"
              style={{
                top: px(ROW3[0]),
                height: px(ROW3[1] - ROW3[0]),
                opacity: from("trashArmed") && !from("rowOut") ? 1 : 0,
                transform: from("rowOut") ? "scale(0.96)" : "none",
              }}
            >
              <img src={img("row3-red")} alt="" draggable={false} />
              <img
                className={`ko-trash ${from("wobble") && !from("trashPress2") ? "ko-trash--tilt" : ""} ${from("trashPress2") ? "ko-trash--press" : ""}`}
                src={img("trash-red")}
                alt=""
                draggable={false}
                style={{ left: px(299), top: px(544 - ROW3[0]), width: px(42), height: px(42) }}
              />
            </span>
            {/* everything below the removed row closes up (from 2.4) */}
            <Crop
              src={img("s2-4")}
              box={[0, ROW2[1], 390, 844]}
              style={{
                top: px(ROW2[1] + CLOSE_UP),
                transform: from("closeUp") ? `translateY(${px(-CLOSE_UP)})` : "none",
                ...show("rowOut"),
                transition: "transform 380ms cubic-bezier(0.32, 0.72, 0, 1)",
              }}
            />
            {/* 2.4 settled: Skip remaining suggestions fades in */}
            <img className="ko-over" src={img("s2-4")} alt="" draggable={false} style={show("skip")} />

            {/* splits added; Submit & proceed lights up */}
            <Press box={[236, 418.5, 340, 455.5]} on={is("split1Press")} />
            {row(img("s2-5"), ROW1, "split1")}
            <Press box={[236, 482.5, 340, 519.5]} on={is("split2Press")} />
            <img className="ko-over" src={img("s2-5")} alt="" draggable={false} style={show("split2")} />
            <Press box={[40, 675, 350, 715]} on={is("submitPress")} />
          </AppPage>

          {/* 2.6: the next song dissolves in; the stepper stays put */}
          <AppPage src={img("s2-6")} style={{ zIndex: 2, ...show("song2") }} />
        </div>

        {/* 3.1 Submitting? Please remember */}
        <div className="ko-page ko-sheet" style={{ zIndex: 4, transform: from("remember") ? "translateY(0)" : "translateY(100%)" }}>
          <AppPage src={img("s3-1")} bg="#001e57" style={{}}>
            <Press box={[28, 719, 364, 759]} on={is("rememberPress")} />
          </AppPage>
        </div>

        {/* 3.2 Submitted, rings ripple from the check */}
        <AppPage src={img("s3-2")} bg="#0059ff" style={{ zIndex: 5, ...show("submitted") }}>
          <svg className="ko-rings" viewBox="0 0 390 844" preserveAspectRatio="none">
            {RINGS.map(([r, o], i) => (
              <circle
                key={r}
                className={`ko-ring ${ringsOn ? "ko-ring--on" : ""}`}
                cx={194.75}
                cy={194.75}
                r={r}
                style={{
                  transformOrigin: "194.75px 194.75px",
                  opacity: ringsOn ? o : 0,
                  transitionDelay: ringsOn ? `${i * RING_STAGGER_MS}ms` : "0ms",
                }}
              />
            ))}
          </svg>
        </AppPage>

        <span className={`ko-home ${from("remember") && !from("reset") ? "ko-home--light" : ""}`} />

        {/* loop: dissolve back to Home */}
        <AppPage src={G("home")} bg="#fff" style={{ zIndex: 6, ...show("reset"), transition: "opacity 600ms ease" }} />
      </div>
    </PhoneFrame>
  );
}

/** The GIF version: plays straight away and loops (or waits for
 *  window.kgPlay() when the page has ?capture). */
export default function ReviewFlowGif() {
  const [n, setN] = useState(0);
  const [typed, setTyped] = useState(0);
  const [instant, setInstant] = useState(true);
  useEffect(() => {
    let timers: number[] = [];
    const run = () => {
      timers.forEach((t) => window.clearTimeout(t));
      setInstant(true);
      setN(0);
      setTyped(0);
      timers = [window.setTimeout(() => setInstant(false), 50)];
      TIMELINE.forEach(([st, ms]) => timers.push(window.setTimeout(() => setN(at(st)), ms)));
      RUNS.forEach((_, i) => timers.push(window.setTimeout(() => setTyped(i + 1), TYPE_START + (i + 1) * CHAR_MS)));
      timers.push(window.setTimeout(run, LOOP_MS));
    };
    const w = window as unknown as { kgPlay?: () => void };
    if (new URLSearchParams(window.location.search).has("capture")) w.kgPlay = run;
    else run();
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, []);
  return (
    <div className="ko" data-step={STEPS[n]}>
      <div className="ko-col" style={{ width: "100%" }}>
        <ReviewPhone n={n} typed={typed} instant={instant} />
      </div>
    </div>
  );
}
