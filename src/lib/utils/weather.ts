// FreshDrinkTimer — Weather / Geolocation utility
import { fetch } from '@tauri-apps/plugin-http';

const FALLBACK_TEMP = 15;
const CACHE_DURATION_MS = 15 * 60 * 1000; // 15 min

let cachedTemp: number | null = null;
let cacheTimestamp = 0;

interface OpenMeteoResponse {
  current?: {
    temperature_2m?: number;
  };
}

async function getPosition(): Promise<{ latitude: number; longitude: number } | null> {
  try {
    const { getCurrentPosition, checkPermissions, requestPermissions } = await import('@tauri-apps/plugin-geolocation');
    
    let perms = await checkPermissions();
    if (perms.location !== 'granted') {
      perms = await requestPermissions(['location']);
    }
    if (perms.location !== 'granted') {
      return null;
    }

    const pos = await getCurrentPosition();
    return {
      latitude: pos.coords.latitude,
      longitude: pos.coords.longitude,
    };
  } catch (e) {
    console.warn('Geolocation unavailable:', e);
    return null;
  }
}

export async function getOutdoorTemperature(): Promise<{ tempC: number; source: 'gps' | 'fallback' }> {
  // Check cache
  if (cachedTemp !== null && Date.now() - cacheTimestamp < CACHE_DURATION_MS) {
    return { tempC: cachedTemp, source: 'gps' };
  }

  try {
    const pos = await getPosition();
    if (!pos) {
      return { tempC: FALLBACK_TEMP, source: 'fallback' };
    }

    const url = `https://api.open-meteo.com/v1/forecast?latitude=${pos.latitude}&longitude=${pos.longitude}&current=temperature_2m`;
    const response = await fetch(url, {
      method: 'GET',
      connectTimeout: 5000,
    });

    if (!response.ok) {
      return { tempC: FALLBACK_TEMP, source: 'fallback' };
    }

    const data = (await response.json()) as OpenMeteoResponse;
    const temp = data?.current?.temperature_2m;

    if (temp == null || temp < -10 || temp > 50) {
      return { tempC: FALLBACK_TEMP, source: 'fallback' };
    }

    // Cache it
    cachedTemp = Math.round(temp);
    cacheTimestamp = Date.now();

    return { tempC: cachedTemp, source: 'gps' };
  } catch (e) {
    console.warn('Weather fetch failed:', e);
    return { tempC: FALLBACK_TEMP, source: 'fallback' };
  }
}
