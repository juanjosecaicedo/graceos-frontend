import { CHURCH_COOKIE } from "@/lib/church-scope/constants";

const CHANNEL = "graceos:church-scope";
const listeners = new Set<() => void>();

export const readChurchId = (): number | undefined => {
  const match = document.cookie.match(new RegExp(`(?:^|; )${CHURCH_COOKIE}=(\\d+)`));
  return Number(match?.[1]) || undefined;
};

const emit = () => listeners.forEach((listener) => listener());

/** `beforeEmit` corre con la cookie ya escrita y antes de que React repinte. */
export function writeChurchId(next: number | undefined, beforeEmit?: () => void) {
  const maxAge = next ? 60 * 60 * 24 * 365 : 0;
  document.cookie = `${CHURCH_COOKIE}=${next ?? ""}; path=/; max-age=${maxAge}; samesite=lax`;
  beforeEmit?.();
  emit();

  // Las cookies no emiten eventos: se avisa a las demás pestañas.
  const channel = new BroadcastChannel(CHANNEL);
  channel.postMessage(next ?? null);
  channel.close();
}

export function subscribeChurchId(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

export function onExternalChange(handler: () => void) {
  const channel = new BroadcastChannel(CHANNEL);
  channel.onmessage = () => {
    handler();
    emit();
  };
  return () => channel.close();
}
