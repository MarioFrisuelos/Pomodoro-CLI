// timer.ts: the countdown itself, independent of how it is displayed.
export interface CountdownHandlers {
  onTick(remainingSeconds: number): void;
  onDone(): void;
  onOvertime(overtimeSeconds: number): void;
}

/** How often we check the clock, in milliseconds. */
const CHECK_INTERVAL_MS = 100;

/**
 * Start a countdown of totalSeconds, followed by an open-ended overtime count.
 * Returns a function that cancels it.
 */
export function startCountdown(totalSeconds: number, handlers: CountdownHandlers): () => void {
  const endAt = performance.now() + totalSeconds * 1000;
  let lastShown = -1; // a value that never equals a real "seconds left"
  let done = false; // becomes true once we reach zero and switch to overtime
  let lastOvertime = 0; // last overtime second we reported

  const check = (): void => {
    const now = performance.now();

    if (!done) {
      const remaining = Math.max(0, Math.ceil((endAt - now) / 1000));

      if (remaining !== lastShown) {
        lastShown = remaining;
        handlers.onTick(remaining);
      }
      if (remaining === 0) {
        done = true;
        handlers.onDone();
      }

      return;
    }

    const overtime = Math.floor((now - endAt) / 1000);
    if (overtime > lastOvertime) {
      lastOvertime = overtime;
      handlers.onOvertime(overtime);
    }
  };

  const interval = setInterval(check, CHECK_INTERVAL_MS);
  check(); // draw the starting time right away instead of after 100 ms

  return () => clearInterval(interval);
}
