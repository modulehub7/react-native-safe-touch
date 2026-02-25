/**
 * Shared state for global tap debouncing.
 * Used by all patched components so rapid taps anywhere are coalesced.
 */
let lastPressTime = 0;
let debounceMs = 500;

const MIN_DEBOUNCE = 0;
const MAX_DEBOUNCE = 60_000; // 1 minute cap

export function setDebounce(ms: number): void {
  const n = Number(ms);
  if (!Number.isFinite(n) || n < MIN_DEBOUNCE) {
    debounceMs = 500;
    return;
  }
  debounceMs = Math.min(n, MAX_DEBOUNCE);
}

export function getDebounce(): number {
  return debounceMs;
}

export function shouldBlockPress(): boolean {
  const now = Date.now();
  if (now - lastPressTime < debounceMs) {
    return true;
  }
  lastPressTime = now;
  return false;
}
