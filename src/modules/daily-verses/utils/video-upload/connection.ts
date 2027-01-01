import { throwIfAborted } from "./errors";

interface NetworkInformation {
  type?: string;
  effectiveType?: string;
}

export function connectionDetails() {
  const connection = (navigator as Navigator & { connection?: NetworkInformation }).connection;
  return {
    connection_type: connection?.type ?? null,
    effective_type: connection?.effectiveType ?? null,
  };
}

function waitFor(signal: AbortSignal, subscribe: (done: () => void) => () => void): Promise<void> {
  return new Promise((resolve, reject) => {
    const finish = (settle: () => void) => () => {
      unsubscribe();
      signal.removeEventListener("abort", onAbort);
      settle();
    };
    const onAbort = finish(() => reject(new DOMException("Aborted", "AbortError")));
    const unsubscribe = subscribe(finish(resolve));
    signal.addEventListener("abort", onAbort);
  });
}

export async function sleep(ms: number, signal: AbortSignal) {
  throwIfAborted(signal);
  await waitFor(signal, (done) => {
    const timer = setTimeout(done, ms);
    return () => clearTimeout(timer);
  });
}

export async function waitUntilOnline(signal: AbortSignal) {
  throwIfAborted(signal);
  if (navigator.onLine) return;
  await waitFor(signal, (done) => {
    window.addEventListener("online", done);
    return () => window.removeEventListener("online", done);
  });
}
