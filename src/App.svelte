<script lang="ts">
  import HomeScreen from './lib/components/HomeScreen.svelte';
  import Wizard from './lib/components/Wizard.svelte';
  import TimerScreen from './lib/components/TimerScreen.svelte';
  import TimerListScreen from './lib/components/TimerListScreen.svelte';
  import { appState } from './lib/stores/appState.svelte.js';
  import { initStore, getActiveTimers, getUserSettings } from './lib/stores/persistence.js';
  import { initNotifications } from './lib/utils/notifications.js';
  import { warmupTTS } from './lib/utils/tts.js';
  import { i18n } from './lib/i18n/index.svelte.js';
  import type { LocaleCode } from './lib/i18n/types.js';
  import { onMount } from 'svelte';

  let loading = $state(true);
  let notifWarning = $state(false);

  onMount(async () => {
    try {
      await initStore();

      const settings = await getUserSettings();
      appState.userSettings = settings;

      // Set locale from saved settings or detect
      const locale = (settings.locale || i18n.detectLocale()) as LocaleCode;
      await i18n.setLocale(locale);

      // Resume active timers
      const timers = await getActiveTimers();
      if (timers.length > 0) {
        appState.activeTimers = timers;
        appState.screen = timers.length === 1 ? 'timer' : 'timers';
        appState.currentTimerIndex = 0;
      }

      const granted = await initNotifications();
      if (!granted) {
        notifWarning = true;
      }

      // Pre-warm TTS voice list for fast playback later
      warmupTTS();
    } catch (e) {
      console.error('Init error:', e);
    } finally {
      loading = false;
    }
  });
</script>

<main class="app">
  {#if loading}
    <div class="loading">
      <div class="loading-icon">
        <svg viewBox="0 0 48 48" fill="none" stroke="#FF8C00" stroke-width="2">
          <rect x="12" y="6" width="18" height="32" rx="3"/>
          <ellipse cx="21" cy="7" rx="8" ry="3"/>
          <ellipse cx="21" cy="37" rx="8" ry="3"/>
          <path d="M30 14 c4 0 6 3 6 5 c0 2 -2 5 -6 5"/>
        </svg>
      </div>
      <p>{i18n.t('loading')}</p>
    </div>
  {:else}
    {#if notifWarning && appState.screen === 'home'}
      <div class="notif-warning">
        {i18n.t('notif_warning')}
      </div>
    {/if}

    {#if appState.screen === 'home'}
      <HomeScreen />
    {:else if appState.screen === 'wizard'}
      <Wizard />
    {:else if appState.screen === 'timer'}
      <TimerScreen />
    {:else if appState.screen === 'timers'}
      <TimerListScreen />
    {/if}
  {/if}
</main>

<style>
  :global(*) {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
  }

  :global(body) {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    background: #0a0a0a;
    color: #fff;
    overflow-x: hidden;
    -webkit-user-select: none;
    user-select: none;
    -webkit-tap-highlight-color: transparent;
  }

  :global(html, body, #app) {
    height: 100%;
    width: 100%;
    overflow: hidden;
  }

  .app {
    display: flex;
    flex-direction: column;
    height: 100%;
    max-width: 480px;
    margin: 0 auto;
    position: relative;
    overflow: hidden;
  }

  .loading {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    height: 100vh;
    gap: 1rem;
  }

  .loading-icon {
    width: 48px;
    height: 48px;
    animation: spin 1s linear infinite;
  }

  @keyframes spin {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
  }

  .loading p {
    color: #888;
    font-size: 1rem;
  }

  .notif-warning {
    padding: 0.6rem 1rem;
    background: rgba(255, 140, 0, 0.12);
    border-bottom: 1px solid #FF8C00;
    color: #FF8C00;
    font-size: 0.8rem;
    text-align: center;
  }
</style>
