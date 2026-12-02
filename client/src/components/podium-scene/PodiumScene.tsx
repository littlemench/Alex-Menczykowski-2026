import { useEffect, useRef, useState } from "react";
import "./podium-scene.css";

/**
 * PodiumScene: Podium Platform thumbnail.
 *
 * The top-left of the Podium side navigation, lockup and all, over a fluid
 * gradient that keeps moving slowly.
 *   rest:   the amra version (orb / Podium, indigo nav, lavender gradient)
 *   active: the lockup flashes twice (slow, then quick) before settling on
 *           Kobalt, while the gradient and nav dissolve slowly to the Kobalt
 *           version (1.4s); the background keeps moving the same way.
 *           Leaving dissolves straight back to amra, with no flash.
 *   reduced motion: no drift or flicker; the two versions swap at once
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

// the lockup's flicker on a change of brand: how long each flash holds (ms),
// alternating target / previous, ending on the target
const FLICKER = [220, 80]; // one flash: Kobalt long, back to amra short, then Kobalt

export default function PodiumScene({ active, reducedMotion = false }: PodiumSceneProps) {
  // rest is amra; hover switches to Kobalt
  const REST = "amra" as const;
  const target: "kobalt" | "amra" = active ? "kobalt" : REST;
  const [logo, setLogo] = useState<"kobalt" | "amra">(target);
  const firstRun = useRef(true);
  useEffect(() => {
    if (firstRun.current || reducedMotion) {
      firstRun.current = false;
      setLogo(target);
      return undefined;
    }
    // leaving: no flicker, the lockup dissolves back with everything else
    if (target === REST) {
      setLogo(REST);
      return undefined;
    }
    const other = REST;
    const timers: number[] = [];
    let t = 0;
    FLICKER.forEach((ms, i) => {
      timers.push(window.setTimeout(() => setLogo(i % 2 === 0 ? target : other), t));
      t += ms;
    });
    timers.push(window.setTimeout(() => setLogo(target), t));
    return () => timers.forEach((x) => window.clearTimeout(x));
  }, [target, reducedMotion]);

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
      className={`pod ${target === "amra" ? "pod--amra" : ""} ${reducedMotion ? "pod--reduced" : ""}`}
      style={{
        borderRadius: `${20 * k}px`,
        // the KOSIGN thumbnail's shadow, exactly
        boxShadow: `0 ${32 * k}px ${76 * k}px rgba(0, 0, 0, 0.3), 0 ${4 * k}px ${12 * k}px rgba(0, 0, 0, 0.08)`,
      }}
      data-active={active}
      data-logo={logo}
      role="img"
      aria-label="Podium: the amra version of the platform's navigation, changing to the Kobalt version"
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
            <span className="pod-side" />
            <img className="pod-nav" src={b.nav} alt="" draggable={false} />
          </div>
        </div>
      ))}
      {/* the lockup sits above both versions, so it can flicker on its own */}
      <div className="pod-card pod-card--logos" aria-hidden="true">
        {BRANDS.map((b) => (
          <img
            key={b.key}
            className={`pod-logo pod-logo--${b.key}`}
            src={b.logo}
            alt=""
            draggable={false}
            style={{
              opacity: logo === b.key ? 1 : 0,
              // flashes are instant; the return to amra dissolves with the scene
              transition: target === REST && !reducedMotion ? "opacity 1400ms ease-in-out" : "none",
            }}
          />
        ))}
      </div>
      <span className="pod-grain" aria-hidden="true" />
    </div>
    </div>
  );
}
