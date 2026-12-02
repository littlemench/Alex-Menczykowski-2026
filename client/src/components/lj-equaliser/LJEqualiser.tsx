import { useEffect, useRef, useState } from "react";
import { LJ } from "./lj-logo-data";
import "./lj-equaliser.css";

/**
 * LJEqualiser: List Jockey thumbnail.
 *
 * The List Jockey logo drawn as pixels on a canvas. On hover the wordmark's
 * pixels become an audio equaliser: every pixel column of every letter is a
 * bar, bouncing from the baseline, with the same pixel size and colour, and
 * a peak pixel that falls back slowly. Columns switch over in a quick sweep
 * from left to right. On leave they sweep back and re-align to the
 * wordmark. The mark (left) stays as it is.
 * Reduced motion: the logo stays still.
 */

const INK = "#1f1f1f";
const ROWS = LJ.rows;
const LOGO_W = 0.8; // logo width as a share of the frame
const SWEEP_MS = 360; // left-to-right switch-over, both ways
const STEP_MS = 85; // how often the bars pick new levels

interface Col {
  x: number; // left edge, logo units
  word: boolean[]; // row -> filled in the wordmark
  order: number; // 0..1 across the wordmark, for the sweep
  level: number; // current bar height, rows (float)
  target: number;
  peak: number;
  band: number; // 0..1, its place in the "spectrum"
}

function buildCols(): Col[] {
  const cols: Col[] = [];
  const first = LJ.letters[0].x;
  const last = LJ.letters[LJ.letters.length - 1];
  const span = last.x + last.cols * LJ.cell - first;
  LJ.letters.forEach((L) => {
    for (let c = 0; c < L.cols; c++) {
      const word = Array(ROWS).fill(false);
      L.cells.forEach(([cc, r]) => {
        if (cc === c) word[r] = true;
      });
      const x = L.x + c * LJ.cell;
      const t = (x - first) / span;
      cols.push({ x, word, order: t, level: 0, target: 0, peak: 0, band: t });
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
  const [k, setK] = useState(0.37);
  const state = useRef({
    cols: buildCols(),
    mode: "word" as "word" | "eq",
    switchAt: 0, // when the current sweep began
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
      setK(w / 1232);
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
    // the wordmark, column by column
    const progress = (now - s.switchAt) / SWEEP_MS; // sweep position, 0..1+
    s.cols.forEach((col) => {
      const switched = progress >= col.order;
      const inEq = s.mode === "eq" ? switched : !switched && s.switchAt > 0;
      if (!inEq) {
        for (let r = 0; r < ROWS; r++) if (col.word[r]) cell(col.x, LJ.top + r * LJ.cell, LJ.cell);
        return;
      }
      const n = Math.max(1, Math.round(col.level));
      const inset = LJ.cell * 0.09; // LED gaps while it's an equaliser
      for (let i = 0; i < n; i++) cell(col.x, LJ.top + (ROWS - 1 - i) * LJ.cell, LJ.cell, inset);
      const pk = Math.round(col.peak);
      if (pk > n) cell(col.x, LJ.top + (ROWS - pk) * LJ.cell, LJ.cell, inset);
    });
  }

  // levels: a simple "spectrum" - stronger in the lows, a beat every so often
  function step(now: number) {
    const s = state.current;
    if (now - s.lastStep >= STEP_MS) {
      s.lastStep = now;
      const beat = Math.random() < 0.3 ? 1.1 : 0.8;
      s.cols.forEach((col) => {
        const shape = 0.95 - col.band * 0.45 + Math.sin(col.band * 11 + now / 420) * 0.12;
        col.target = Math.min(ROWS, Math.max(1, ROWS * shape * beat * (0.55 + Math.random() * 0.6)));
      });
    }
    s.cols.forEach((col) => {
      const rise = col.target > col.level ? 0.55 : 0.18; // quick attack, slower release
      col.level += (col.target - col.level) * rise;
      col.peak = Math.max(col.level, col.peak - 0.12);
    });
  }

  useEffect(() => {
    const s = state.current;
    if (reducedMotion) {
      s.mode = "word";
      s.switchAt = 0;
      draw(performance.now());
      return undefined;
    }
    const now = performance.now();
    if (active) {
      s.mode = "eq";
      s.switchAt = now;
      s.cols.forEach((c) => {
        c.level = c.word.filter(Boolean).length; // start from the letter's own height
        c.peak = c.level;
      });
    } else if (s.mode === "eq") {
      s.mode = "word";
      s.switchAt = now; // sweep back to the wordmark
    }
    cancelAnimationFrame(s.raf);
    const tick = (t: number) => {
      if (s.mode === "eq" || t - s.switchAt < SWEEP_MS + 50) {
        step(t);
        draw(t);
        s.raf = requestAnimationFrame(tick);
      } else {
        s.switchAt = 0;
        draw(t);
      }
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
        style={{
          borderRadius: `${20 * k}px`,
          boxShadow: `0 ${32 * k}px ${76 * k}px rgba(0, 0, 0, 0.3), 0 ${4 * k}px ${12 * k}px rgba(0, 0, 0, 0.08)`,
        }}
      >
        <canvas ref={canvasRef} className="lje-canvas" role="img" aria-label="List Jockey" />
      </div>
    </div>
  );
}
