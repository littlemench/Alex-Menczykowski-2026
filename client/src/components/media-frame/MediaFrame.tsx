import type { ReactNode } from "react";
import "./media-frame.css";

/**
 * MediaFrame: an image with the KOSIGN thumbnail's rounded corners and soft
 * two-layer shadow, scaled to its width (the thumbnail's values are in units
 * of a 1232px-wide frame). Put it inside an element with .mf-wrap.
 */
export default function MediaFrame({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mf ${className}`}>{children}</div>;
}
