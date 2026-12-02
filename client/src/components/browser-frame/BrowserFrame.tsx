import type { ReactNode } from "react";
import "./browser-frame.css";

/**
 * BrowserFrame: a simple browser window laid over an image, from the
 * Browser.svg spec (1440 wide): a 40px top bar with three traffic-light
 * circles, white at 10% with a background blur behind it so the image shows
 * through, #F5F5F5 hairlines, 16px top corners and 24px bottom corners.
 * Everything scales with the frame's width.
 */
export default function BrowserFrame({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`bf ${className}`}>
      {children}
      <div className="bf-bar" aria-hidden="true">
        <span className="bf-dot" style={{ left: "calc(var(--bf) * 13.5)" }} />
        <span className="bf-dot" style={{ left: "calc(var(--bf) * 38.5)" }} />
        <span className="bf-dot" style={{ left: "calc(var(--bf) * 63.5)" }} />
      </div>
      <span className="bf-edge" aria-hidden="true" />
    </div>
  );
}
