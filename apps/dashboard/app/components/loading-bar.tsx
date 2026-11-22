import { useIsFetching, useIsMutating } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { useNavigation } from "react-router";

/**
 * Thin bar at the top of the window while a page or its data is loading. It waits 150 ms
 * before showing, so quick loads don't flicker, then creeps forward until the work is done.
 */
export function LoadingBar() {
  // Call every hook on every render (no short-circuit), as React requires.
  const fetching = useIsFetching();
  const mutating = useIsMutating();
  const navigation = useNavigation();
  const busy = fetching + mutating > 0 || navigation.state !== "idle";
  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!busy) {
      if (!visible) return;
      setProgress(100);
      const hide = setTimeout(() => {
        setVisible(false);
        setProgress(0);
      }, 250);
      return () => clearTimeout(hide);
    }
    const show = setTimeout(() => {
      setVisible(true);
      setProgress(15);
    }, 150);
    const creep = setInterval(() => setProgress((p) => (p < 90 ? p + (90 - p) * 0.1 : p)), 200);
    return () => {
      clearTimeout(show);
      clearInterval(creep);
    };
  }, [busy, visible]);

  if (!visible) return null;
  return (
    <div
      role="progressbar"
      aria-busy="true"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(progress)}
      className="pointer-events-none fixed inset-x-0 top-0 z-[100] h-1"
    >
      <div
        className="h-full bg-gradient-to-r from-brand-green via-emerald-400 to-brand-green shadow-[0_0_8px_rgba(0,146,70,0.6)] transition-[width] duration-200 ease-out"
        style={{ width: `${progress}%` }}
      />
    </div>
  );
}
