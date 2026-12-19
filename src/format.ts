/**
 * Format seconds as MM:SS, or as HH:MM:SS when showHours is true.
 *
 * The caller decides showHours ONCE from the total duration (an hour or more),
 * not from the time remaining. Otherwise a 1h30m timer would switch from
 * "01:00:00" to "59:59" mid-run and the clock would jump in width.
 */
export function formatTime(seconds: number, showHours: boolean): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  if (showHours) {
    return `${pad(hours)}:${pad(minutes)}:${pad(secs)}`;
  }

  return `${pad(minutes)}:${pad(secs)}`;
}

function pad(n: number): string {
  return String(n).padStart(2, '0');
}
