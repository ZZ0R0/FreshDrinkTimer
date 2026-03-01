<script lang="ts">
  import { appState } from '../stores/appState.svelte.js';
  import { removeActiveTimer } from '../stores/persistence.js';
  import { formatTime } from '../utils/format.js';
  import { i18n } from '../i18n/index.svelte.js';

  function viewTimer(index: number) {
    appState.currentTimerIndex = index;
    appState.screen = 'timer';
  }

  function newTimer() {
    appState.resetWizard();
    appState.screen = 'wizard';
  }

  function goHome() {
    appState.screen = 'home';
  }

  async function deleteTimer(id: string, event: Event) {
    event.stopPropagation();
    await removeActiveTimer(id);
    appState.removeTimer(id);
    if (appState.activeTimers.length === 0) {
      appState.screen = 'home';
    }
  }

  function getRemainingSeconds(finishMs: number): number {
    return Math.max(0, Math.ceil((finishMs - Date.now()) / 1000));
  }

  // Re-render every second
  let tick = $state(0);
  let intervalId: ReturnType<typeof setInterval> | null = null;

  $effect(() => {
    intervalId = setInterval(() => { tick++; }, 1000);
    return () => { if (intervalId) clearInterval(intervalId); };
  });
</script>

<div class="timer-list">
  <h2 class="list-title">{i18n.t('timer_list_title')}</h2>

  {#if appState.activeTimers.length === 0}
    <div class="empty-state">
      <div class="empty-icon">
        <svg viewBox="0 0 48 48" fill="none" stroke="#FF8C00" stroke-width="1.5" opacity="0.5">
          <rect x="10" y="8" width="22" height="32" rx="3"/>
          <ellipse cx="21" cy="9" rx="9" ry="3"/>
          <ellipse cx="21" cy="39" rx="9" ry="3"/>
          <path d="M32 17 c4 0 6 3 6 6 c0 3 -2 6 -6 6"/>
        </svg>
      </div>
      <p class="empty-text">{i18n.t('timer_list_empty')}</p>
    </div>
  {:else}
    <div class="timers">
      {#each appState.activeTimers as timer, i}
        {@const remaining = getRemainingSeconds(timer.tFinishUnixMs)}
        {@const done = remaining <= 0}
        <!-- force re-evaluation via tick -->
        {#key tick}
        <div
          class="timer-card"
          class:done
          role="button"
          tabindex="0"
          onclick={() => viewTimer(i)}
          onkeydown={(e) => e.key === 'Enter' && viewTimer(i)}
        >
          <div class="card-left">
            <div class="card-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="#FF8C00" stroke-width="1.5">
                {#if done}
                  <rect x="6" y="4" width="12" height="16" rx="2"/>
                  <ellipse cx="12" cy="5" rx="5" ry="2"/>
                  <path d="M18 10 c3 0 4 2 4 4 c0 2 -1 4 -4 4"/>
                {:else}
                  <rect x="4" y="2" width="16" height="20" rx="3"/>
                  <line x1="4" y1="9" x2="20" y2="9"/>
                  <line x1="10" y1="12" x2="10" y2="18" opacity="0.5"/>
                  <line x1="7" y1="15" x2="13" y2="15" opacity="0.5"/>
                {/if}
              </svg>
            </div>
          </div>
          <div class="card-center">
            <div class="card-label">{timer.label ?? i18n.t('timer_name', { n: i + 1 })}</div>
            <div class="card-mode">{timer.request.mode} · {timer.request.volume_liters}L</div>
          </div>
          <div class="card-right">
            {#if done}
              <span class="card-done-badge">{i18n.t('timer_done_title')}</span>
            {:else}
              <span class="card-time">{formatTime(remaining)}</span>
            {/if}
          </div>
          <span class="card-delete" role="button" tabindex="0" onclick={(e) => deleteTimer(timer.id, e)} onkeydown={(e) => { if (e.key === 'Enter') deleteTimer(timer.id, e); }}>✕</span>
        </div>
        {/key}
      {/each}
    </div>
  {/if}

  <div class="list-actions">
    <button class="new-timer-btn" onclick={newTimer}>
      {i18n.t('timer_new')}
    </button>
    <button class="home-btn" onclick={goHome}>
      {i18n.t('back')}
    </button>
  </div>
</div>

<style>
  .timer-list {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 1.2rem;
    padding: 1.5rem 1rem;
    min-height: 100%;
  }

  .list-title {
    font-size: 1.6rem;
    font-weight: 800;
    color: #FF8C00;
    margin: 0;
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }

  .empty-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.8rem;
    padding: 3rem 1rem;
  }

  .empty-icon {
    width: 48px;
    height: 48px;
    opacity: 0.5;
  }

  .empty-text {
    font-size: 1rem;
    color: #555;
    margin: 0;
  }

  .timers {
    display: flex;
    flex-direction: column;
    gap: 0.8rem;
    width: 100%;
    max-width: 420px;
  }

  .timer-card {
    display: flex;
    align-items: center;
    gap: 0.8rem;
    padding: 1rem;
    border: 2px solid #333;
    border-radius: 14px;
    background: #111;
    color: #fff;
    cursor: pointer;
    transition: all 0.15s ease;
    font-family: inherit;
    text-align: left;
    position: relative;
    width: 100%;
  }

  .timer-card:hover {
    border-color: #FF8C00;
    background: rgba(255, 140, 0, 0.06);
  }

  .timer-card.done {
    border-color: #FF8C00;
    background: rgba(255, 140, 0, 0.08);
  }

  .card-left {
    width: 32px;
    height: 32px;
  }

  .card-icon {
    width: 28px;
    height: 28px;
  }

  .card-center {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 0.2rem;
  }

  .card-label {
    font-size: 1rem;
    font-weight: 600;
  }

  .card-mode {
    font-size: 0.8rem;
    color: #888;
  }

  .card-right {
    text-align: right;
  }

  .card-time {
    font-size: 1.2rem;
    font-weight: 700;
    font-family: 'Courier New', monospace;
    color: #FF8C00;
  }

  .card-done-badge {
    font-size: 0.85rem;
    font-weight: 700;
    color: #FF8C00;
    padding: 0.3rem 0.6rem;
    background: rgba(255, 140, 0, 0.15);
    border-radius: 8px;
  }

  .card-delete {
    position: absolute;
    top: 0.4rem;
    right: 0.4rem;
    width: 24px;
    height: 24px;
    display: flex;
    align-items: center;
    justify-content: center;
    border: none;
    border-radius: 50%;
    background: rgba(244, 67, 54, 0.2);
    color: #F44336;
    font-size: 0.7rem;
    cursor: pointer;
    opacity: 0;
    transition: opacity 0.15s ease;
    user-select: none;
  }

  .timer-card:hover .card-delete {
    opacity: 1;
  }

  .list-actions {
    display: flex;
    gap: 1rem;
    margin-top: 1rem;
  }

  .new-timer-btn {
    padding: 0.9rem 2rem;
    border: none;
    border-radius: 14px;
    background: linear-gradient(135deg, #FF8C00, #FF6200);
    color: #fff;
    font-size: 1.1rem;
    font-weight: 700;
    cursor: pointer;
    transition: all 0.15s ease;
    font-family: inherit;
    box-shadow: 0 4px 16px rgba(255, 140, 0, 0.3);
  }

  .new-timer-btn:hover {
    transform: scale(1.03);
  }

  .home-btn {
    padding: 0.9rem 1.5rem;
    border: 2px solid #333;
    border-radius: 14px;
    background: transparent;
    color: #888;
    font-size: 1rem;
    cursor: pointer;
    font-family: inherit;
  }

  .home-btn:hover {
    color: #FF8C00;
    border-color: #FF8C00;
  }
</style>
