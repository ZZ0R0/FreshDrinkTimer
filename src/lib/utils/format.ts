// FreshDrinkTimer — Utility functions

/** Format seconds to mm:ss or hh:mm:ss */
export function formatTime(totalSeconds: number): string {
  const s = Math.max(0, Math.ceil(totalSeconds));
  const hours = Math.floor(s / 3600);
  const minutes = Math.floor((s % 3600) / 60);
  const seconds = s % 60;

  const mm = String(minutes).padStart(2, '0');
  const ss = String(seconds).padStart(2, '0');

  if (hours > 0) {
    const hh = String(hours).padStart(2, '0');
    return `${hh}:${mm}:${ss}`;
  }
  return `${mm}:${ss}`;
}

/** Format seconds to human-readable French string */
export function formatDuration(totalSeconds: number): string {
  const s = Math.max(0, Math.ceil(totalSeconds));
  const hours = Math.floor(s / 3600);
  const minutes = Math.floor((s % 3600) / 60);

  if (hours > 0 && minutes > 0) {
    return `≈ ${hours}h${String(minutes).padStart(2, '0')}`;
  }
  if (hours > 0) {
    return `≈ ${hours}h`;
  }
  if (minutes > 0) {
    return `≈ ${minutes} min`;
  }
  return '< 1 min';
}

/** Generate a simple UUID v4 */
export function generateId(): string {
  return crypto.randomUUID();
}
