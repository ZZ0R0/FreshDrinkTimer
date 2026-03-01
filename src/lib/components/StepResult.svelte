<script lang="ts">
  import { appState } from '../stores/appState.svelte.js';
  import { addActiveTimer, getNextNotificationId, saveUserSettings } from '../stores/persistence.js';
  import { sendTimerNotification } from '../utils/notifications.js';
  import { formatDuration, generateId } from '../utils/format.js';
  import { i18n } from '../i18n/index.svelte.js';
  import type { ActiveTimer } from '../types/index.js';

  let starting = $state(false);

  let durationText = $derived(
    appState.coolingResult
      ? formatDuration(appState.coolingResult.seconds_to_target)
      : '—'
  );

  async function startTimer() {
    if (!appState.coolingResult || !appState.selectedMode || !appState.selectedContainerType ||
        appState.selectedVolume === null || !appState.selectedMaterial ||
        appState.tStartC === null || appState.tTargetC === null) return;

    starting = true;

    try {
      const now = Date.now();
      const finishMs = now + appState.coolingResult.seconds_to_target * 1000;
      const notifId = await getNextNotificationId();
      const timerNum = appState.activeTimers.length + 1;

      const timer: ActiveTimer = {
        id: generateId(),
        notificationId: notifId,
        tFinishUnixMs: finishMs,
        request: {
          mode: appState.selectedMode,
          container_type: appState.selectedContainerType,
          volume_liters: appState.selectedVolume,
          material: appState.selectedMaterial,
          t_start_c: appState.tStartC,
          t_target_c: appState.tTargetC,
          k_user: appState.userSettings.kUser,
        },
        secondsToTarget: appState.coolingResult.seconds_to_target,
        warnings: appState.coolingResult.warnings,
        createdAt: now,
        label: i18n.t('timer_name', { n: timerNum }),
      };

      await addActiveTimer(timer);
      appState.addTimer(timer);

      // Save last choices
      await saveUserSettings({
        ...appState.userSettings,
        lastMode: appState.selectedMode,
        lastContainerType: appState.selectedContainerType,
        lastVolume: appState.selectedVolume,
        lastMaterial: appState.selectedMaterial,
      });

      // Schedule notification via timeout (for desktop)
      const delay = finishMs - Date.now();
      if (delay > 0) {
        setTimeout(() => {
          sendTimerNotification();
        }, delay);
      }

      appState.screen = 'timer';
    } catch (e) {
      console.error('Failed to start timer:', e);
    } finally {
      starting = false;
    }
  }

  function goBack() {
    appState.wizardStep = 'target';
  }

  async function startTestTimer() {
    if (!appState.coolingResult || !appState.selectedMode || !appState.selectedContainerType ||
        appState.selectedVolume === null || !appState.selectedMaterial ||
        appState.tStartC === null || appState.tTargetC === null) return;

    starting = true;

    try {
      const now = Date.now();
      const finishMs = now + 2_000; // 2 seconds for testing
      const notifId = await getNextNotificationId();
      const timerNum = appState.activeTimers.length + 1;

      const timer: ActiveTimer = {
        id: generateId(),
        notificationId: notifId,
        tFinishUnixMs: finishMs,
        request: {
          mode: appState.selectedMode,
          container_type: appState.selectedContainerType,
          volume_liters: appState.selectedVolume,
          material: appState.selectedMaterial,
          t_start_c: appState.tStartC,
          t_target_c: appState.tTargetC,
          k_user: appState.userSettings.kUser,
        },
        secondsToTarget: 2,
        warnings: [],
        createdAt: now,
        label: `TEST ${i18n.t('timer_name', { n: timerNum })}`,
      };

      await addActiveTimer(timer);
      appState.addTimer(timer);

      // Fire notification after 2 seconds
      setTimeout(() => {
        sendTimerNotification();
      }, 2_000);

      appState.screen = 'timer';
    } catch (e) {
      console.error('Failed to start test timer:', e);
    } finally {
      starting = false;
    }
  }
</script>

<div class="step">
  <h2 class="step-title">{i18n.t('step_result_title')}</h2>

  <div class="result-card">
    <div class="result-time">{durationText}</div>
    <div class="result-sub">{i18n.t('result_estimated_time')}</div>
  </div>

  {#if appState.coolingResult?.warnings.length}
    <div class="warnings">
      {#each appState.coolingResult.warnings as warning}
        <div class="warning-box" class:danger={warning.level === 'Danger'} class:caution={warning.level === 'Caution'}>
          {warning.message}
        </div>
      {/each}
    </div>
  {/if}

  <div class="details">
    <span class="detail">
      <svg class="detail-icon" viewBox="0 0 24 24" fill="none" stroke="#FF8C00" stroke-width="1.5"><rect x="4" y="2" width="16" height="20" rx="3"/><line x1="4" y1="9" x2="20" y2="9"/><circle cx="16" cy="5.5" r="1.2"/></svg>
      {appState.selectedMode}
    </span>
    <span class="detail">
      <svg class="detail-icon" viewBox="0 0 24 24" fill="none" stroke="#FF8C00" stroke-width="1.5"><path d="M20 7H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2z"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/></svg>
      {appState.selectedVolume}L {appState.selectedMaterial}
    </span>
    <span class="detail">
      <svg class="detail-icon" viewBox="0 0 24 24" fill="none" stroke="#FF8C00" stroke-width="1.5"><path d="M14 14.76V3.5a2.5 2.5 0 0 0-5 0v11.26a4.5 4.5 0 1 0 5 0z"/></svg>
      {appState.tStartC}°C → {appState.tTargetC}°C
    </span>
  </div>

  <button class="start-btn" onclick={startTimer} disabled={starting}>
    {#if starting}
      {i18n.t('starting')}
    {:else}
      {i18n.t('start_timer')}
    {/if}
  </button>
  <button class="test-btn" onclick={startTestTimer} disabled={starting}>
    TEST 0:02
  </button>
  <button class="back-btn" onclick={goBack}>← {i18n.t('back')}</button>
</div>

<style>
  .step {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.8rem;
    padding: 1rem;
    width: 100%;
    height: 100%;
    justify-content: center;
  }

  .step-title {
    font-size: 1.6rem;
    font-weight: 800;
    color: #FF8C00;
    text-align: center;
    margin: 0;
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }

  .result-card {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.4rem;
    padding: 1.5rem 2rem;
    background: linear-gradient(135deg, #FF6200, #FF8C00);
    border-radius: 20px;
    min-width: 200px;
    box-shadow: 0 4px 24px rgba(255, 140, 0, 0.3);
  }

  .result-time {
    font-size: 2.5rem;
    font-weight: 800;
    color: #fff;
  }

  .result-sub {
    font-size: 0.85rem;
    color: rgba(255, 255, 255, 0.8);
  }

  .warnings {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    width: 100%;
    max-width: 380px;
  }

  .warning-box {
    padding: 0.7rem 1rem;
    border-radius: 10px;
    font-size: 0.9rem;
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

  .details {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 0.5rem;
  }

  .detail {
    display: flex;
    align-items: center;
    gap: 0.4rem;
    font-size: 0.85rem;
    color: #888;
    padding: 0.3rem 0.7rem;
    background: #111;
    border-radius: 8px;
  }

  .detail :global(.detail-icon) {
    width: 16px;
    height: 16px;
    flex-shrink: 0;
  }

  .start-btn {
    padding: 1rem 3rem;
    border: none;
    border-radius: 16px;
    background: linear-gradient(135deg, #FF8C00, #FF6200);
    color: #fff;
    font-size: 1.3rem;
    font-weight: 700;
    cursor: pointer;
    transition: all 0.15s ease;
    margin-top: 0.5rem;
    font-family: inherit;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    box-shadow: 0 4px 16px rgba(255, 140, 0, 0.3);
  }

  .start-btn:hover {
    transform: scale(1.04);
  }

  .start-btn:active {
    transform: scale(0.97);
  }

  .start-btn:disabled {
    opacity: 0.6;
    cursor: wait;
  }

  .back-btn {
    padding: 0.6rem 1.5rem;
    border: none;
    border-radius: 10px;
    background: transparent;
    color: #666;
    font-size: 1rem;
    cursor: pointer;
    font-family: inherit;
  }

  .back-btn:hover {
    color: #FF8C00;
  }

  .test-btn {
    padding: 0.6rem 2rem;
    border: 2px dashed #555;
    border-radius: 12px;
    background: rgba(255, 255, 255, 0.03);
    color: #888;
    font-size: 0.9rem;
    font-weight: 600;
    cursor: pointer;
    font-family: inherit;
    transition: all 0.15s ease;
    letter-spacing: 0.05em;
  }

  .test-btn:hover {
    border-color: #FF8C00;
    color: #FF8C00;
  }

  .test-btn:active {
    transform: scale(0.97);
  }

  .test-btn:disabled {
    opacity: 0.4;
    cursor: wait;
  }
</style>
