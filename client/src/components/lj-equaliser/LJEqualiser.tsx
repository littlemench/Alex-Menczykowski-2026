import { useEffect, useRef } from "react";
import { LJ, LJ_EQ } from "./lj-logo-data";
import "./lj-equaliser.css";

/**
 * LJEqualiser: List Jockey thumbnail.
 *
 * The List Jockey logo drawn as pixels on a canvas. On hover the letters
 * themselves act as an audio equaliser: each pixel column of each letter
 * shows its own pixels only from the baseline up to a bouncing level, so the
 * letterforms rise and fall column by column. While it plays the letters are
 * drawn on bigger blocks (13.3px, so the L's stem is two blocks wide); at
 * rest they're the exact wordmark. On leave every column fills back up to the full letter at
 * the same time. The mark stays as it is.
 * Reduced motion: the logo stays still.
 */

const INK = "#1f1f1f";
const ROWS = LJ_EQ.rows; // equaliser rows (bigger blocks)
const LOGO_W = 0.8; // logo width as a share of the frame
const STEP_MS = 320; // how often the columns pick new levels

interface Col {
  x: number; // left edge, logo units
  w: number; // block width
  word: boolean[]; // row -> filled in the wordmark
  level: number; // current bar height, rows (float)
  target: number;
  band: number; // 0..1, its place in the "spectrum"
}

function buildCols(): Col[] {
  const cols: Col[] = [];
  const first = LJ_EQ.letters[0].x;
  const last = LJ_EQ.letters[LJ_EQ.letters.length - 1];
  const span = last.x + last.cols * last.bw - first;
  LJ_EQ.letters.forEach((L) => {
    for (let c = 0; c < L.cols; c++) {
      const word = Array(ROWS).fill(false);
      L.cells.forEach(([cc, r]) => {
        if (cc === c) word[r] = true;
      });
      const x = L.x + c * L.bw;
      const t = (x - first) / span;
      cols.push({ x, w: L.bw, word, level: 0, target: 0, band: t });
    }
  });
  return cols;
}

export interface LJEqualiserProps {
  active: boolean;
  reducedMotion?: boolean;
}

export default function LJEqualiser({ active, reducedMotion = false }: LJEqualiserProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const state = useRef({
    cols: buildCols(),
    mode: "word" as "word" | "eq" | "fill",
    raf: 0,
    lastStep: 0,
    size: { w: 0, h: 0, dpr: 1 },
  });

  // size the canvas to the frame
  useEffect(() => {
    const el = frameRef.current;
    const cv = canvasRef.current;
    if (!el || !cv) return undefined;
    const measure = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = el.clientWidth;
      const h = el.clientHeight;
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      state.current.size = { w, h, dpr };
      draw(performance.now());
    };
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    measure();
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function draw(now: number) {
    const cv = canvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const { w, h, dpr } = state.current.size;
    const s = state.current;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, cv.width, cv.height);
    // logo units -> device px, centred
    const scale = ((w * LOGO_W) / LJ.w) * dpr;
    const ox = (w * dpr - LJ.w * scale) / 2;
    const oy = (h * dpr - LJ.h * scale) / 2;
    ctx.fillStyle = INK;
    const px = (v: number) => Math.round(ox + v * scale);
    const py = (v: number) => Math.round(oy + v * scale);
    const cell = (x: number, y: number, size: number, inset = 0) => {
      const x0 = px(x + inset), x1 = px(x + size - inset);
      const y0 = py(y + inset), y1 = py(y + size - inset);
      ctx.fillRect(x0, y0, Math.max(1, x1 - x0), Math.max(1, y1 - y0));
    };
    // the mark, unchanged
    LJ.icon.forEach(([x, y]) => cell(x, y, LJ.iconSize));
    // the wordmark: exact at rest; on the equaliser's bigger blocks while it plays
    if (s.mode === "word") {
      LJ.letters.forEach((L) =>
        L.cells.forEach(([c, r]) => cell(L.x + c * LJ.cell, LJ.top + r * LJ.cell, LJ.cell))
      );
      return;
    }
    const B = LJ_EQ.block;
    s.cols.forEach((col) => {
      // the letter's own blocks, shown from the baseline up to the level
      const from = ROWS - Math.max(1, Math.round(col.level));
      for (let r = from; r < ROWS; r++) {
        if (!col.word[r]) continue;
        const y = LJ_EQ.top + r * B;
        const x0 = px(col.x), x1 = px(col.x + col.w);
        const y0 = py(y), y1 = py(y + B);
        ctx.fillRect(x0, y0, Math.max(1, x1 - x0), Math.max(1, y1 - y0));
      }
    });
  }

  // levels: a simple "spectrum" - stronger in the lows, a beat every so often
  function step(now: number) {
    const s = state.current;
    if (s.mode === "fill") {
      // leaving: every column fills back up to the full letter together
      s.cols.forEach((col) => {
        col.level += (ROWS - col.level) * 0.08;
      });
      return;
    }
    if (now - s.lastStep >= STEP_MS) {
      s.lastStep = now;
      const beat = Math.random() < 0.35 ? 1.15 : 0.7;
      s.cols.forEach((col) => {
        // a rolling wave across the letters plus plenty of per-column spread
        const wave = 0.55 + Math.sin(col.band * 9 + now / 650) * 0.3;
        col.target = Math.min(ROWS, Math.max(1, ROWS * beat * (wave * 0.5 + Math.random() * 0.75)));
      });
    }
    s.cols.forEach((col) => {
      const rise = col.target > col.level ? 0.12 : 0.045; // smooth attack, slow release
      col.level += (col.target - col.level) * rise;
    });
  }

  useEffect(() => {
    const s = state.current;
    if (reducedMotion) {
      s.mode = "word";
      draw(performance.now());
      return undefined;
    }
    if (active) {
      if (s.mode === "word") s.cols.forEach((c) => (c.level = ROWS)); // start from the full letters
      s.mode = "eq";
      s.lastStep = 0;
    } else if (s.mode !== "word") {
      s.mode = "fill";
    }
    cancelAnimationFrame(s.raf);
    const tick = (t: number) => {
      if (s.mode === "word") {
        draw(t);
        return;
      }
      step(t);
      if (s.mode === "fill" && s.cols.every((c) => c.level > ROWS - 0.5)) s.mode = "word";
      draw(t);
      s.raf = requestAnimationFrame(tick);
    };
    s.raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(s.raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, reducedMotion]);

  return (
    <div className="lje-wrap">
      <div
        ref={frameRef}
        className="lje"
        data-mode={active && !reducedMotion ? "eq" : "word"}
      >
        <canvas ref={canvasRef} className="lje-canvas" role="img" aria-label="List Jockey" />
      </div>
    </div>
  );
}
