import { useEffect, useRef, useState } from "react";
import PodiumScene from "@/components/podium-scene/PodiumScene";

/**
 * PodiumLockup: the Podium thumbnail's card on its own, no gradient, its right
 * and bottom edges fading into the page. While in view it dissolves between
 * the amra and Kobalt versions, holding each for a moment.
 */
const HOLD_MS = 2600; // each brand rests this long; the dissolve itself is 1.4s

export default function PodiumLockup() {
  const ref = useRef<HTMLDivElement>(null);
  const [kobalt, setKobalt] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    let timer = 0;
    const tick = () => {
      setKobalt((v) => !v);
      timer = window.setTimeout(tick, HOLD_MS + 1400);
    };
    const io = new IntersectionObserver(([e]) => {
      window.clearTimeout(timer);
      if (e.isIntersecting && !mq.matches) timer = window.setTimeout(tick, HOLD_MS);
    });
    io.observe(el);
    return () => {
      io.disconnect();
      window.clearTimeout(timer);
    };
  }, []);

  return (
    <div ref={ref}>
      <PodiumScene active={kobalt} reducedMotion={reduced} plain />
    </div>
  );
}
