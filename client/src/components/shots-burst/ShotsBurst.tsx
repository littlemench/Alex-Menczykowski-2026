import { useEffect, useRef, useState } from "react";
import "./shots-burst.css";

/**
 * ShotsBurst: Shots thumbnail.
 *
 * The SHOTS wordmark, white and centred, over film photography in a frame
 * sized and shadowed like the KOSIGN and Podium thumbnails.
 *   rest:   the first photo
 *   active: the photos hard-cut behind the logo, about 8 a second, looping;
 *           back to the first photo on leave
 *   reduced motion: stays on the first photo
 * A faint dark wash keeps the logo legible on the paler photos.
 */

const COUNT = 17;
const PHOTOS = Array.from({ length: COUNT }, (_, i) => `/shots/${String(i + 1).padStart(2, "0")}.webp`);
const FRAME_MS = 120;

export interface ShotsBurstProps {
  active: boolean;
  reducedMotion?: boolean;
}

export default function ShotsBurst({ active, reducedMotion = false }: ShotsBurstProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [i, setI] = useState(0);
  const [k, setK] = useState(0.37); // 1 KOSIGN unit (1232 wide) in px
  const [near, setNear] = useState(false); // load the burst once the card is close

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const measure = () => setK(el.clientWidth / 1232);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "400px" });
    io.observe(el);
    return () => {
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!active || reducedMotion) {
      setI(0);
      return undefined;
    }
    const t = window.setInterval(() => setI((n) => (n + 1) % COUNT), FRAME_MS);
    return () => window.clearInterval(t);
  }, [active, reducedMotion]);

  return (
    <div className="sb-wrap">
      <div
        ref={ref}
        className="sb"
        data-frame={i}
        style={{
          borderRadius: `${20 * k}px`,
          boxShadow: `0 ${32 * k}px ${76 * k}px rgba(0, 0, 0, 0.3), 0 ${4 * k}px ${12 * k}px rgba(0, 0, 0, 0.08)`,
        }}
      >
        {PHOTOS.map((src, n) =>
          n === 0 || near ? (
            <img
              key={src}
              className="sb-photo"
              src={src}
              alt=""
              draggable={false}
              decoding="async"
              style={{ opacity: n === i ? 1 : 0 }}
            />
          ) : null
        )}
        <span className="sb-wash" aria-hidden="true" />
        <img className="sb-logo" src="/shots/logo.svg" alt="Shots" draggable={false} />
      </div>
    </div>
  );
}
