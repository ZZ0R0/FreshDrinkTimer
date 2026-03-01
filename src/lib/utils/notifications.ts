// FreshDrinkTimer — Notification helpers
import {
  isPermissionGranted,
  requestPermission,
  sendNotification,
  createChannel,
  Importance,
  type Channel,
} from '@tauri-apps/plugin-notification';
import { i18n } from '../i18n/index.svelte.js';
import { speak } from './tts.js';

let permissionGranted = false;
let channelCreated = false;

const CHANNEL: Channel = {
  id: 'timers',
  name: 'Timers',
  importance: Importance.High,
  sound: 'default',
  vibration: true,
};

export async function initNotifications(): Promise<boolean> {
  try {
    permissionGranted = await isPermissionGranted();
    if (!permissionGranted) {
      const result = await requestPermission();
      permissionGranted = result === 'granted';
    }

    if (permissionGranted && !channelCreated) {
      try {
        await createChannel(CHANNEL);
        channelCreated = true;
      } catch {
        // Channel may already exist
        channelCreated = true;
      }
    }

    return permissionGranted;
  } catch (e) {
    console.error('Failed to init notifications:', e);
    return false;
  }
}

export function isNotificationPermissionGranted(): boolean {
  return permissionGranted;
}

export async function sendTimerNotification(): Promise<void> {
  if (!permissionGranted) return;

  try {
    sendNotification({
      title: `${i18n.t('notif_title')}`,
      body: i18n.t('notif_body'),
      channelId: 'timers',
    });
  } catch (e) {
    console.error('Failed to send notification:', e);
  }

  // TTS announcement — speaks in the selected language
  try {
    await speak(i18n.t('notif_body_voice'));
  } catch {
    // TTS is best-effort, don't block on failure
  }
}

// Note: Tauri v2 notification scheduling varies by platform.
// For MVP we use a simpler approach: the frontend sets a JS timeout
// and if the app is open it sends the notification directly.
// The ActiveTimer is persisted so on relaunch we can re-check.
export async function scheduleTimerEnd(finishUnixMs: number): Promise<void> {
  const delay = finishUnixMs - Date.now();
  if (delay <= 0) {
    await sendTimerNotification();
    return;
  }

  // For desktop (no real scheduled notifications), we rely on the
  // JS setTimeout + persisted timer for resume on relaunch.
  // The setTimeout is set in the Timer component.
}
