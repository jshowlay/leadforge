"use client";

import { useEffect, useRef, useState } from "react";

export function useCountUp(target: number, durationMs = 700, decimals = 0) {
  const [display, setDisplay] = useState(0);
  const startVal = useRef(0);

  useEffect(() => {
    const from = startVal.current;
    const start = performance.now();
    let raf = 0;
    let cancelled = false;

    const tick = (now: number) => {
      if (cancelled) return;
      const t = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - t, 3);
      const v = from + (target - from) * eased;
      setDisplay(decimals > 0 ? Number(v.toFixed(decimals)) : Math.round(v));
      if (t < 1) raf = requestAnimationFrame(tick);
      else startVal.current = target;
    };

    raf = requestAnimationFrame(tick);
    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
    };
  }, [target, durationMs, decimals]);

  return display;
}
