import { useEffect, useRef, useState } from "react";
import "./podium-scene.css";

/**
 * PodiumScene: Podium Platform thumbnail.
 *
 * The top-left of the Podium side navigation, lockup and all, over a fluid
 * gradient that keeps moving slowly.
 *   rest:   the Kobalt version (K / Podium, olive nav, lime gradient)
 *   active: dissolves to the amra version (orb / Podium, indigo nav,
 *           lavender gradient); the background keeps moving the same way
 *   reduced motion: no drift; the two versions swap without animating
 *
 * The gradient is the brand's exported gradient, drifting slowly, with three
 * blurred colour fields (primary, dark, light) flowing through the frame on
 * their own cycles, so the visible edges around the card keep changing.
 * Grain sits on top, still.
 */

const BRANDS = [
  { key: "kobalt", grad: "/podium/grad-kobalt.webp", nav: "/podium/nav-kobalt.webp", logo: "/podium/logo-kobalt.png" },
  { key: "amra", grad: "/podium/grad-amra.webp", nav: "/podium/nav-amra.webp", logo: "/podium/logo-amra.png" },
] as const;

export interface PodiumSceneProps {
  active: boolean;
  reducedMotion?: boolean;
}

export default function PodiumScene({ active, reducedMotion = false }: PodiumSceneProps) {
  const ref = useRef<HTMLDivElement>(null);
  // frame radius and shadow in real pixels, scaled as the KOSIGN thumbnail's
  // (1232 units wide), measured rather than left to container units
  const [k, setK] = useState(0.37);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const measure = () => setK(el.clientWidth / 1232);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // pause the drift while the card is off screen
  useEffect(() => {
    const el = ref.current;
    if (!el || reducedMotion) return undefined;
    const io = new IntersectionObserver(([e]) => el.classList.toggle("pod--paused", !e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, [reducedMotion]);

  return (
    <div className="pod-wrap">
    <div
      ref={ref}
      className={`pod ${active ? "pod--amra" : ""} ${reducedMotion ? "pod--reduced" : ""}`}
      style={{
        borderRadius: `${20 * k}px`,
        // the KOSIGN thumbnail's shadow, exactly
        boxShadow: `0 ${32 * k}px ${76 * k}px rgba(0, 0, 0, 0.3), 0 ${4 * k}px ${12 * k}px rgba(0, 0, 0, 0.08)`,
      }}
      data-active={active}
      role="img"
      aria-label="Podium: the Kobalt version of the platform's navigation, changing to the amra version"
    >
      {BRANDS.map((b) => (
        <div key={b.key} className={`pod-layer pod-layer--${b.key}`}>
          <div className="pod-bg" aria-hidden="true">
            <img className="pod-grad pod-grad--a" src={b.grad} alt="" draggable={false} />
            {/* colour fields in the brand palette, flowing through the frame */}
            <span className="pod-blob pod-blob--primary" />
            <span className="pod-blob pod-blob--dark" />
            <span className="pod-blob pod-blob--light" />
          </div>
          <div className="pod-card">
            <img className="pod-nav" src={b.nav} alt="" draggable={false} />
            <img className="pod-logo" src={b.logo} alt="" draggable={false} />
          </div>
        </div>
      ))}
      <span className="pod-grain" aria-hidden="true" />
    </div>
    </div>
  );
}
