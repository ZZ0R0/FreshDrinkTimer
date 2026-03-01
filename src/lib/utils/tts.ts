// FreshDrinkTimer — Text-to-Speech engine
// Uses the Web Speech API (SpeechSynthesis) available in modern WebViews.
// Picks a voice matching the app locale for an "AI assistant" feel.

import { i18n } from '../i18n/index.svelte.js';
import type { LocaleCode } from '../i18n/types.js';

/** Map app locale codes to BCP-47 language tags for speechSynthesis */
const LOCALE_TO_BCP47: Record<LocaleCode, string> = {
  en: 'en-US',
  fr: 'fr-FR',
  it: 'it-IT',
  es: 'es-ES',
  pt: 'pt-BR',
  de: 'de-DE',
  nl: 'nl-NL',
  zh: 'zh-CN',
  ru: 'ru-RU',
  pl: 'pl-PL',
};

/** Whether TTS is supported in this environment */
export function isTTSAvailable(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

/**
 * Find the best voice for the given locale.
 * Prefers voices with a name suggesting quality (e.g., "Google", "enhanced", "premium").
 */
function pickVoice(lang: string): SpeechSynthesisVoice | null {
  const voices = speechSynthesis.getVoices();
  if (voices.length === 0) return null;

  const langLower = lang.toLowerCase();
  const langBase = langLower.split('-')[0];

  // All voices matching the language
  const matching = voices.filter(
    (v) =>
      v.lang.toLowerCase() === langLower ||
      v.lang.toLowerCase().startsWith(langBase + '-')
  );

  if (matching.length === 0) {
    // Fallback: any voice with matching base language
    const fallback = voices.find((v) =>
      v.lang.toLowerCase().startsWith(langBase)
    );
    return fallback ?? null;
  }

  // Prefer "premium" / "enhanced" / "Google" voices for AI-like quality
  const quality = matching.find((v) => {
    const n = v.name.toLowerCase();
    return (
      n.includes('google') ||
      n.includes('premium') ||
      n.includes('enhanced') ||
      n.includes('neural') ||
      n.includes('wavenet')
    );
  });
  if (quality) return quality;

  // Prefer non-local (network) voices
  const remote = matching.find((v) => !v.localService);
  if (remote) return remote;

  return matching[0];
}

/**
 * Speak a text using the Web Speech API in the current app language.
 * Returns a Promise that resolves when speech ends (or rejects on error).
 */
export function speak(text: string): Promise<void> {
  return new Promise((resolve, reject) => {
    if (!isTTSAvailable()) {
      resolve(); // Silently skip on unsupported platforms
      return;
    }

    // Cancel any ongoing speech
    speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    const bcp47 = LOCALE_TO_BCP47[i18n.locale] ?? 'en-US';
    utterance.lang = bcp47;

    // Slightly slower rate for "AI assistant" feel
    utterance.rate = 0.92;
    utterance.pitch = 1.0;
    utterance.volume = 1.0;

    const voice = pickVoice(bcp47);
    if (voice) {
      utterance.voice = voice;
    }

    utterance.onend = () => resolve();
    utterance.onerror = (e) => {
      console.warn('TTS error:', e);
      resolve(); // Don't block on TTS failure
    };

    speechSynthesis.speak(utterance);
  });
}

/**
 * Pre-warm the voice list. On some platforms, getVoices() returns
 * an empty array until the voiceschanged event fires. Call this early.
 */
export function warmupTTS(): void {
  if (!isTTSAvailable()) return;

  // Trigger voice loading
  speechSynthesis.getVoices();

  // Some engines fire 'voiceschanged' asynchronously
  if (speechSynthesis.onvoiceschanged !== undefined) {
    speechSynthesis.addEventListener('voiceschanged', () => {
      speechSynthesis.getVoices(); // Cache it
    }, { once: true });
  }
}
