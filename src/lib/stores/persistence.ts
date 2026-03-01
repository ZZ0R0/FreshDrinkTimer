// FreshDrinkTimer — Persistence layer using @tauri-apps/plugin-store
import { load } from '@tauri-apps/plugin-store';
import type { ActiveTimer, UserSettings } from '../types/index.js';
import { DEFAULT_USER_SETTINGS } from '../types/index.js';

const STORE_PATH = 'fresh_drink_timer.json';
const CURRENT_SCHEMA_VERSION = 1;

let storeInstance: Awaited<ReturnType<typeof load>> | null = null;

async function getStore() {
  if (!storeInstance) {
    storeInstance = await load(STORE_PATH, { autoSave: true, defaults: {} });
  }
  return storeInstance;
}

// ── Migration ───────────────────────────────────────────────────────

export async function initStore(): Promise<void> {
  try {
    const store = await getStore();
    const version = await store.get<number>('schema_version') ?? 0;

    if (version < 1) {
      await store.set('user_settings', DEFAULT_USER_SETTINGS);
      await store.set('schema_version', CURRENT_SCHEMA_VERSION);
      await store.set('next_notification_id', 1);
      await store.save();
    }
  } catch (e) {
    console.error('Store init failed, will use defaults:', e);
  }
}

// ── Active Timers (multi-timer) ─────────────────────────────────────

export async function getActiveTimers(): Promise<ActiveTimer[]> {
  try {
    const store = await getStore();
    // Migrate old single-timer format
    const single = await store.get<ActiveTimer>('active_timer');
    if (single) {
      await store.delete('active_timer');
      await store.set('active_timers', [single]);
      await store.save();
      return [single];
    }
    return await store.get<ActiveTimer[]>('active_timers') ?? [];
  } catch {
    return [];
  }
}

export async function setActiveTimers(timers: ActiveTimer[]): Promise<void> {
  const store = await getStore();
  await store.set('active_timers', timers);
  await store.save();
}

export async function addActiveTimer(timer: ActiveTimer): Promise<void> {
  const timers = await getActiveTimers();
  timers.push(timer);
  await setActiveTimers(timers);
}

export async function removeActiveTimer(id: string): Promise<void> {
  const timers = await getActiveTimers();
  await setActiveTimers(timers.filter(t => t.id !== id));
}

// Legacy compat
export async function getActiveTimer(): Promise<ActiveTimer | null> {
  const timers = await getActiveTimers();
  return timers[0] ?? null;
}

export async function clearActiveTimer(): Promise<void> {
  await setActiveTimers([]);
}

// ── User Settings ───────────────────────────────────────────────────

export async function getUserSettings(): Promise<UserSettings> {
  try {
    const store = await getStore();
    return await store.get<UserSettings>('user_settings') ?? { ...DEFAULT_USER_SETTINGS };
  } catch {
    return { ...DEFAULT_USER_SETTINGS };
  }
}

export async function saveUserSettings(settings: UserSettings): Promise<void> {
  const store = await getStore();
  await store.set('user_settings', settings);
  await store.save();
}

// ── Notification ID counter ─────────────────────────────────────────

export async function getNextNotificationId(): Promise<number> {
  const store = await getStore();
  const id = await store.get<number>('next_notification_id') ?? 1;
  await store.set('next_notification_id', id + 1);
  await store.save();
  return id;
}
