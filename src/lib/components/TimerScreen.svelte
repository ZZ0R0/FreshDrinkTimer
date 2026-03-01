<script lang="ts">
  import { appState } from '../stores/appState.svelte.js';
  import { removeActiveTimer, setActiveTimers } from '../stores/persistence.js';
  import { sendTimerNotification } from '../utils/notifications.js';
  import { speak } from '../utils/tts.js';
  import { formatTime } from '../utils/format.js';
  import { i18n } from '../i18n/index.svelte.js';

  let remainingSeconds = $state(0);
  let intervalId: ReturnType<typeof setInterval> | null = null;
  let timeoutId: ReturnType<typeof setTimeout> | null = null;
  let isDone = $state(false);

  function updateCountdown() {
    const timer = appState.currentTimer;
    if (!timer) return;
    const remaining = (timer.tFinishUnixMs - Date.now()) / 1000;
    if (remaining <= 0) {
      remainingSeconds = 0;
      isDone = true;
      if (intervalId) clearInterval(intervalId);
      sendTimerNotification();
    } else {
      remainingSeconds = remaining;
      isDone = false;
    }
  }

  $effect(() => {
    const timer = appState.currentTimer;
    if (timer) {
      updateCountdown();
      intervalId = setInterval(updateCountdown, 1000);

      const delay = timer.tFinishUnixMs - Date.now();
      if (delay > 0) {
        timeoutId = setTimeout(() => {
          sendTimerNotification();
        }, delay);
      }
    }

    return () => {
      if (intervalId) clearInterval(intervalId);
      if (timeoutId) clearTimeout(timeoutId);
    };
  });

  let displayTime = $derived(formatTime(remainingSeconds));

  let finishTimeStr = $derived(
    appState.currentTimer
      ? new Date(appState.currentTimer.tFinishUnixMs).toLocaleTimeString(i18n.locale, {
          hour: '2-digit',
          minute: '2-digit',
        })
      : ''
  );

  let timerLabel = $derived(appState.currentTimer?.label ?? '');

  async function stop() {
    if (intervalId) clearInterval(intervalId);
    if (timeoutId) clearTimeout(timeoutId);
    const timer = appState.currentTimer;
    if (timer) {
      await removeActiveTimer(timer.id);
      appState.removeTimer(timer.id);
    }
    appState.goHome();
  }

  async function snooze() {
    const timer = appState.currentTimer;
    if (!timer) return;
    const newFinish = timer.tFinishUnixMs + 120_000; // +2 min
    appState.updateTimer(timer.id, t => ({ ...t, tFinishUnixMs: newFinish }));
    await setActiveTimers(appState.activeTimers);
    isDone = false;
    updateCountdown();

    if (timeoutId) clearTimeout(timeoutId);
    const delay = newFinish - Date.now();
    if (delay > 0) {
      timeoutId = setTimeout(() => {
        sendTimerNotification();
      }, delay);
    }
  }

  async function acknowledge() {
    const timer = appState.currentTimer;
    if (timer) {
      await removeActiveTimer(timer.id);
      appState.removeTimer(timer.id);
    }
    appState.goHome();
  }

  function viewAllTimers() {
    appState.screen = 'timers';
  }

  let hasMultipleTimers = $derived(appState.activeTimers.length > 1);

  let isSpeaking = $state(false);

  async function replayTTS() {
    isSpeaking = true;
    try {
      await speak(i18n.t('notif_body_voice'));
    } finally {
      isSpeaking = false;
    }
  }
</script>

<div class="timer-screen">
  {#if timerLabel}
    <div class="timer-title">{timerLabel}</div>
  {/if}

  {#if isDone}
    <!-- DONE state -->
    <div class="done-section">
      <div class="done-icon">
        <svg viewBox="0 0 64 64" fill="none" stroke="#FF8C00" stroke-width="2">
          <rect x="14" y="10" width="28" height="44" rx="4"/>
          <ellipse cx="28" cy="12" rx="12" ry="4"/>
          <ellipse cx="28" cy="52" rx="12" ry="4"/>
          <path d="M42 22 c6 0 8 4 8 8 c0 4 -2 8 -8 8" stroke-width="2.5"/>
          <ellipse cx="28" cy="18" rx="10" ry="3" opacity="0.3" fill="#FF8C00"/>
        </svg>
      </div>
      <h2 class="done-title">{i18n.t('timer_done_title')}</h2>
      <p class="done-sub">{i18n.t('timer_done_sub')}</p>

      <button class="tts-btn" onclick={replayTTS} disabled={isSpeaking}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>
          <path d="M15.54 8.46a5 5 0 0 1 0 7.07"/>
          <path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>
        </svg>
        {isSpeaking ? '...' : i18n.t('notif_body_voice')}
      </button>

      <button class="action-btn primary" onclick={acknowledge}>
        {i18n.t('timer_done_ack')}
      </button>

      <button class="action-btn secondary" onclick={snooze}>
        {i18n.t('timer_snooze')}
      </button>
    </div>
  {:else}
    <!-- COUNTING state -->
    <div class="counting-section">
      <div class="timer-icon">
        <svg viewBox="0 0 64 64" fill="none" stroke="#FF8C00" stroke-width="2">
          <rect x="12" y="8" width="40" height="48" rx="6"/>
          <line x1="12" y1="24" x2="52" y2="24"/>
          <line x1="24" y1="32" x2="24" y2="48" opacity="0.5"/>
          <line x1="18" y1="40" x2="30" y2="40" opacity="0.5"/>
          <line x1="40" y1="32" x2="40" y2="48" opacity="0.5"/>
          <line x1="34" y1="40" x2="46" y2="40" opacity="0.5"/>
        </svg>
      </div>
      <h2 class="timer-label">{i18n.t('timer_in_progress')}</h2>

      <div class="timer-display">{displayTime}</div>

      <div class="timer-info">{i18n.t('timer_finish_at', { time: finishTimeStr })}</div>

      {#if appState.currentTimer?.warnings.length}
        <div class="warnings">
          {#each appState.currentTimer.warnings as warning}
            <div class="warning-box" class:danger={warning.level === 'Danger'} class:caution={warning.level === 'Caution'}>
              {warning.message}
            </div>
          {/each}
        </div>
      {/if}

      <div class="actions">
        <button class="action-btn danger-btn" onclick={stop}>
          {i18n.t('timer_stop')}
        </button>
        <button class="action-btn secondary" onclick={snooze}>
          {i18n.t('timer_snooze')}
        </button>
      </div>

      {#if hasMultipleTimers}
        <button class="view-all-btn" onclick={viewAllTimers}>
          {i18n.t('timer_list_title')} ({appState.activeTimers.length})
        </button>
      {/if}
    </div>
  {/if}
</div>

<style>
  .timer-screen {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    min-height: 100%;
    padding: 2rem 1rem;
  }

  .timer-title {
    font-size: 1.1rem;
    font-weight: 600;
    color: #888;
    margin-bottom: 0.5rem;
  }

  /* Counting state */
  .counting-section {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 1rem;
  }

  .timer-icon {
    width: 64px;
    height: 64px;
    animation: pulse 2s ease-in-out infinite;
  }

  @keyframes pulse {
    0%, 100% { transform: scale(1); }
    50% { transform: scale(1.1); }
  }

  .timer-label {
    font-size: 1.3rem;
    font-weight: 600;
    color: #888;
    margin: 0;
  }

  .timer-display {
    font-size: 4.5rem;
    font-weight: 800;
    color: #fff;
    font-family: 'Courier New', monospace;
    letter-spacing: 0.05em;
    text-shadow: 0 0 20px rgba(255, 140, 0, 0.4);
  }

  .timer-info {
    font-size: 0.9rem;
    color: #888;
  }

  .warnings {
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
    max-width: 350px;
    width: 100%;
  }

  .warning-box {
    padding: 0.6rem 0.8rem;
    border-radius: 10px;
    font-size: 0.85rem;
    font-weight: 600;
    text-align: center;
  }

  .warning-box.danger {
    background: rgba(244, 67, 54, 0.15);
    border: 1px solid #F44336;
    color: #ff8a80;
  }

  .warning-box.caution {
    background: rgba(255, 140, 0, 0.1);
    border: 1px solid #FF8C00;
    color: #FFB74D;
  }

  .actions {
    display: flex;
    gap: 1rem;
    margin-top: 1rem;
  }

  .action-btn {
    padding: 1rem 2rem;
    border: none;
    border-radius: 14px;
    font-size: 1.1rem;
    font-weight: 700;
    cursor: pointer;
    transition: all 0.15s ease;
    font-family: inherit;
  }

  .action-btn:active {
    transform: scale(0.95);
  }

  .action-btn.primary {
    background: linear-gradient(135deg, #FF8C00, #FF6200);
    color: #fff;
    padding: 1.2rem 3rem;
    font-size: 1.3rem;
    box-shadow: 0 4px 16px rgba(255, 140, 0, 0.3);
  }

  .action-btn.primary:hover {
    transform: scale(1.04);
  }

  .action-btn.secondary {
    background: #111;
    color: #FF8C00;
    border: 2px solid #FF8C00;
  }

  .action-btn.secondary:hover {
    background: rgba(255, 140, 0, 0.1);
  }

  .action-btn.danger-btn {
    background: rgba(244, 67, 54, 0.15);
    color: #F44336;
    border: 2px solid #F44336;
  }

  .action-btn.danger-btn:hover {
    background: rgba(244, 67, 54, 0.25);
  }

  /* Done state */
  .done-section {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 1.2rem;
  }

  .done-icon {
    width: 80px;
    height: 80px;
    animation: bounce 0.6s ease-out;
  }

  @keyframes bounce {
    0% { transform: scale(0.5); opacity: 0; }
    50% { transform: scale(1.2); }
    100% { transform: scale(1); opacity: 1; }
  }

  .done-title {
    font-size: 2rem;
    font-weight: 800;
    color: #FF8C00;
    margin: 0;
    text-transform: uppercase;
  }

  .done-sub {
    font-size: 1rem;
    color: #888;
    margin: 0;
  }

  .tts-btn {
    display: flex;
    align-items: center;
    gap: 0.6rem;
    padding: 0.7rem 1.4rem;
    border: 1px solid #FF8C00;
    border-radius: 12px;
    background: rgba(255, 140, 0, 0.08);
    color: #FF8C00;
    font-size: 0.95rem;
    font-family: inherit;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s ease;
    animation: fadeIn 0.4s ease-out 0.3s both;
  }

  .tts-btn svg {
    width: 20px;
    height: 20px;
    flex-shrink: 0;
  }

  .tts-btn:hover {
    background: rgba(255, 140, 0, 0.15);
    transform: scale(1.02);
  }

  .tts-btn:active {
    transform: scale(0.98);
  }

  .tts-btn:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  @keyframes fadeIn {
    from { opacity: 0; transform: translateY(8px); }
    to { opacity: 1; transform: translateY(0); }
  }

  .view-all-btn {
    margin-top: 1rem;
    padding: 0.6rem 1.5rem;
    border: 1px solid #333;
    border-radius: 10px;
    background: transparent;
    color: #888;
    font-size: 0.95rem;
    cursor: pointer;
    font-family: inherit;
    transition: all 0.15s ease;
  }

  .view-all-btn:hover {
    color: #FF8C00;
    border-color: #FF8C00;
  }
</style>
