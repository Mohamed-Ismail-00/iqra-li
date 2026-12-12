// Counts a number up from 0 when it first shows (R-06, dashboard). requestAnimationFrame with an
// ease-out curve; with reduced motion, or no animation frames (tests), the final value shows at once.
import { useEffect, useState } from "react";

const DURATION = 900;

export default function useCountUp(target, start) {
  const still =
    typeof window.requestAnimationFrame === "undefined" ||
    (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [value, setValue] = useState(still ? target : 0);

  useEffect(() => {
    if (still || !start) return setValue(target);
    let frame;
    const began = window.performance.now();
    function step(now) {
      const progress = Math.min(1, (now - began) / DURATION);
      setValue(Math.round(target * (1 - Math.pow(1 - progress, 3))));
      if (progress < 1) frame = window.requestAnimationFrame(step);
    }
    frame = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(frame);
  }, [target, start, still]);

  return value;
}
