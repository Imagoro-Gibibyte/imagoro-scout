import { Component, lazy, Suspense, useEffect, useState, type ReactNode } from "react";
import { canonicalRoute } from "../content";
import { DEFAULT_SEA, SEAS } from "./seas";

// three and ogl are large and purely decorative, so they load after the page does.
const ASCIIText = lazy(() => import("./ASCIIText.jsx"));
const MicroSlats = lazy(() => import("./MicroSlats.jsx"));

// The boxes are short, so letters need small cells and a plane that fills the frame.
const ASCII_CELL = 4;
const ASCII_PLANE = 16;
const HERO_PLANE_WIDTH = 170; // Shrinks long titles so they aren't clipped.
const MOBILE_QUERY = "(max-width: 680px)";

export const reducedMotion =
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function useIsMobile(): boolean {
  const [mobile, setMobile] = useState(() =>
    typeof window !== "undefined" ? window.matchMedia(MOBILE_QUERY).matches : false
  );
  useEffect(() => {
    const mq = window.matchMedia(MOBILE_QUERY);
    const update = () => setMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return mobile;
}

/** No WebGL, or a chunk that failed to load, leaves the page as it is without the effect. */
class EffectBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

function Effect({ fallback = null, children }: { fallback?: ReactNode; children: ReactNode }) {
  if (reducedMotion) return <>{fallback}</>;
  return (
    <EffectBoundary fallback={fallback}>
      <Suspense fallback={fallback}>{children}</Suspense>
    </EffectBoundary>
  );
}

/** Fixed behind the page, on every route. */
export function SeaBackdrop({ route }: { route: string }) {
  const sea = SEAS[canonicalRoute(route)] ?? DEFAULT_SEA;
  return (
    <Effect>
      <div aria-hidden="true" className="pf-sea">
        <MicroSlats {...sea} />
      </div>
    </Effect>
  );
}

/**
 * The ASCII layer is decorative, so the real title stays available to screen readers.
 * Below 680px the wide ASCII renderer is skipped and CSS shows a crisp monospace badge.
 */
export function AsciiBrand({ text, fallback }: { text: string; fallback: ReactNode }) {
  const isMobile = useIsMobile();
  return (
    <>
      <span className="pf-sr-only">{text} — Agents do the work. Policy decides what they may touch.</span>
      {!isMobile ? (
        <span className="pf-brand-desktop" aria-hidden="true">
          <Effect fallback={fallback}>
            <span className="pf-brand-ascii">
              <ASCIIText asciiFontSize={ASCII_CELL} planeBaseHeight={ASCII_PLANE} text={text} textColor="#00c9c7" />
            </span>
          </Effect>
        </span>
      ) : null}
      <span className="pf-brand-mobile" aria-hidden="true">
        <span className="pf-brand-mobile-title">*** {text.toUpperCase()} ***</span>
        <span className="pf-brand-mobile-sub">GOVERNANCE-FIRST EXECUTION SUBSTRATE</span>
      </span>
    </>
  );
}

export function AsciiHero({ text }: { text: string }) {
  const isMobile = useIsMobile();
  if (isMobile) return null;
  return (
    <Effect>
      <div aria-hidden="true" className="pf-ascii-hero">
        <ASCIIText
          asciiFontSize={ASCII_CELL}
          planeBaseHeight={Math.min(ASCII_PLANE, HERO_PLANE_WIDTH / text.length)}
          enableHueShift={false}
          enableWaves={false}
          text={text}
          textColor="#00c9c7"
        />
      </div>
    </Effect>
  );
}
