import * as React from "react";

const MOBILE_BREAKPOINT = 768;
function subscribe(breakpoint: number, callback: () => void) {
  const mql = window.matchMedia(`(max-width: ${breakpoint - 1}px)`);
  mql.addEventListener("change", callback);
  return () => mql.removeEventListener("change", callback);
}

export function useIsMobile(breakpoint = MOBILE_BREAKPOINT) {
  return React.useSyncExternalStore(
    React.useCallback((callback: () => void) => subscribe(breakpoint, callback), [breakpoint]),
    () => window.innerWidth < breakpoint,
    () => false,
  );
}
