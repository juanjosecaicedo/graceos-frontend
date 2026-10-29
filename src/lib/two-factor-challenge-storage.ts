const STORAGE_KEY = "graceos_2fa_challenge";
const DEFAULT_TTL_MS = 5 * 60 * 1000;

export interface PendingTwoFactorChallenge {
  challenge_token: string;
  email: string;
  callback_url: string;
  expires_at: number;
}

export interface SaveTwoFactorChallengeInput {
  challenge_token: string;
  email: string;
  callback_url: string;
  ttl_ms?: number;
}

let cachedRaw: string | null | undefined = undefined;
let cachedParsed: PendingTwoFactorChallenge | null = null;
const listeners = new Set<() => void>();

function notifyListeners() {
  cachedRaw = undefined;
  for (const listener of listeners) {
    listener();
  }
}

export function saveTwoFactorChallenge(
  input: SaveTwoFactorChallengeInput,
): void {
  if (typeof window === "undefined") return;
  try {
    const payload: PendingTwoFactorChallenge = {
      challenge_token: input.challenge_token,
      email: input.email,
      callback_url: input.callback_url,
      expires_at: Date.now() + (input.ttl_ms ?? DEFAULT_TTL_MS),
    };
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    notifyListeners();
  } catch {
    // ignore storage errors
  }
}

export function loadTwoFactorChallenge(): PendingTwoFactorChallenge | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) {
      cachedRaw = null;
      cachedParsed = null;
      return null;
    }

    if (raw === cachedRaw && cachedParsed) {
      if (cachedParsed.expires_at <= Date.now()) {
        window.sessionStorage.removeItem(STORAGE_KEY);
        cachedRaw = null;
        cachedParsed = null;
        return null;
      }
      return cachedParsed;
    }

    const parsed = JSON.parse(raw) as PendingTwoFactorChallenge;
    if (
      !parsed ||
      typeof parsed.challenge_token !== "string" ||
      !parsed.challenge_token ||
      typeof parsed.expires_at !== "number" ||
      parsed.expires_at <= Date.now()
    ) {
      window.sessionStorage.removeItem(STORAGE_KEY);
      cachedRaw = null;
      cachedParsed = null;
      return null;
    }

    cachedRaw = raw;
    cachedParsed = parsed;
    return parsed;
  } catch {
    cachedRaw = null;
    cachedParsed = null;
    return null;
  }
}

export function clearTwoFactorChallenge(): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(STORAGE_KEY);
    notifyListeners();
  } catch {
    // ignore storage errors
  }
}

export function getChallengeRemainingSeconds(
  challenge: PendingTwoFactorChallenge,
): number {
  return Math.max(0, Math.floor((challenge.expires_at - Date.now()) / 1000));
}

export function subscribeTwoFactorChallenge(callback: () => void): () => void {
  listeners.add(callback);
  const handleStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) {
      cachedRaw = undefined;
      callback();
    }
  };
  if (typeof window !== "undefined") {
    window.addEventListener("storage", handleStorage);
  }
  return () => {
    listeners.delete(callback);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", handleStorage);
    }
  };
}

export function getTwoFactorChallengeSnapshot(): PendingTwoFactorChallenge | null {
  return loadTwoFactorChallenge();
}

export function getTwoFactorChallengeServerSnapshot(): undefined {
  return undefined;
}
