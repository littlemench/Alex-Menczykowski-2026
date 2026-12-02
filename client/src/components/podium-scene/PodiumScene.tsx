import { useEffect, useRef } from "react";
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

  // pause the drift while the card is off screen
  useEffect(() => {
    const el = ref.current;
    if (!el || reducedMotion) return undefined;
    const io = new IntersectionObserver(([e]) => el.classList.toggle("ps--paused", !e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, [reducedMotion]);

  return (
    <div className="ps-wrap">
    <div
      ref={ref}
      className={`ps ${active ? "ps--amra" : ""} ${reducedMotion ? "ps--reduced" : ""}`}
      data-active={active}
      role="img"
      aria-label="Podium: the Kobalt version of the platform's navigation, changing to the amra version"
    >
      {BRANDS.map((b) => (
        <div key={b.key} className={`ps-layer ps-layer--${b.key}`}>
          <div className="ps-bg" aria-hidden="true">
            <img className="ps-grad ps-grad--a" src={b.grad} alt="" draggable={false} />
            {/* colour fields in the brand palette, flowing through the frame */}
            <span className="ps-blob ps-blob--primary" />
            <span className="ps-blob ps-blob--dark" />
            <span className="ps-blob ps-blob--light" />
          </div>
          <div className="ps-card">
            <img className="ps-nav" src={b.nav} alt="" draggable={false} />
            <img className="ps-logo" src={b.logo} alt="" draggable={false} />
          </div>
        </div>
      ))}
      <span className="ps-grain" aria-hidden="true" />
    </div>
    </div>
  );
}
