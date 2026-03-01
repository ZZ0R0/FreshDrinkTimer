<script lang="ts">
  import { appState } from '../stores/appState.svelte.js';
  import { TEMP_START_PRESETS } from '../types/index.js';
  import { getOutdoorTemperature } from '../utils/weather.js';
  import { i18n } from '../i18n/index.svelte.js';
  import { buildHouse, buildOutdoor, buildSnowflake } from '../utils/models3d.js';
  import Model3D from './Model3D.svelte';

  const presets = TEMP_START_PRESETS;
  let currentIndex = $state(0);
  let animDir = $state<'left' | 'right' | ''>('');
  let loadingWeather = $state(false);
  let sliderValue = $state(22);

  let current = $derived(presets[currentIndex]);

  function prev() {
    animDir = 'left';
    currentIndex = (currentIndex - 1 + presets.length) % presets.length;
    setTimeout(() => { animDir = ''; }, 300);
  }

  function next() {
    animDir = 'right';
    currentIndex = (currentIndex + 1) % presets.length;
    setTimeout(() => { animDir = ''; }, 300);
  }

  async function selectCurrent() {
    const preset = current;
    if (preset.isWeather) {
      loadingWeather = true;
      try {
        const result = await getOutdoorTemperature();
        appState.weatherTemp = result.tempC;
        appState.tStartC = result.tempC;
      } catch {
        appState.tStartC = 15;
      }
      loadingWeather = false;
    } else {
      appState.tStartC = preset.tempC;
    }
    appState.wizardStep = 'target';
  }

  function goBack() {
    appState.wizardStep = 'mode';
  }

  const tempBuilders: Record<string, () => import('three').Object3D> = {
    temp_room: () => buildHouse(),
    temp_outdoor: () => buildOutdoor(),
    temp_already_cold: () => buildSnowflake(),
  };

  function getBuilder(key: string): () => import('three').Object3D {
    return tempBuilders[key] ?? (() => buildHouse());
  }
</script>

<div class="step">
  <h2 class="step-title">{i18n.t('step_temp_title')}</h2>

  <div class="carousel-stage">
    <button class="arrow arrow-left" onclick={prev} aria-label="Previous">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
        <polyline points="15,4 7,12 15,20"/>
      </svg>
    </button>

    <div class="fighter-display">
      <div class="fighter-model" class:slide-left={animDir === 'left'} class:slide-right={animDir === 'right'}>
        {#key currentIndex}
          <Model3D builder={getBuilder(current.i18nKey)} size={200} cameraDistance={4.0} cameraY={0.8} />
        {/key}
      </div>
      <div class="fighter-platform"></div>
    </div>

    <button class="arrow arrow-right" onclick={next} aria-label="Next">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
        <polyline points="9,4 17,12 9,20"/>
      </svg>
    </button>
  </div>

  <div class="name-plate">
    <div class="fighter-name">{i18n.t(current.i18nKey)}</div>
    <div class="fighter-sub">
      {#if current.isWeather && appState.weatherTemp !== null}
        {appState.weatherTemp}°C
      {:else if current.isWeather && loadingWeather}
        {i18n.t('temp_loading_weather')}
      {:else}
        {current.tempC}°C
      {/if}
    </div>
  </div>

  <div class="roster-dots">
    {#each presets as _, i}
      <button
        class="roster-dot"
        class:active={i === currentIndex}
        onclick={() => { currentIndex = i; }}
      ></button>
    {/each}
  </div>

  <button class="select-btn" onclick={selectCurrent} disabled={loadingWeather}>
    {#if loadingWeather}{i18n.t('temp_loading_weather')}{:else}{i18n.t('home_start')}{/if}
  </button>

  <button class="advanced-toggle" onclick={() => appState.showAdvancedStart = !appState.showAdvancedStart}>
    <svg class="gear-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
      <circle cx="12" cy="12" r="3"/>
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>
    </svg>
    {appState.showAdvancedStart ? i18n.t('hide') : i18n.t('advanced')}
  </button>

  {#if appState.showAdvancedStart}
    <div class="advanced-section">
      <div class="slider-label">{sliderValue}°C</div>
      <input
        type="range"
        min="-5"
        max="40"
        step="1"
        bind:value={sliderValue}
        class="slider"
      />
      <button class="confirm-btn" onclick={() => { appState.tStartC = sliderValue; appState.wizardStep = 'target'; }}>
        {i18n.t('validate_temp', { temp: sliderValue })}
      </button>
    </div>
  {/if}

  <button class="back-btn" onclick={goBack}>← {i18n.t('back')}</button>
</div>

<style>
  .step {
    display: flex;
    flex-direction: column;
    align-items: center;
    width: 100%;
    height: 100%;
    padding: 0.5rem 1rem;
    gap: 0;
  }

  .step-title {
    font-size: 1.3rem;
    font-weight: 800;
    color: #FF8C00;
    text-align: center;
    margin: 0;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    flex-shrink: 0;
  }

  .carousel-stage {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    width: 100%;
    max-width: 420px;
    flex: 1;
    min-height: 0;
  }

  .arrow {
    width: 48px;
    height: 48px;
    border: 2px solid #FF8C00;
    border-radius: 50%;
    background: rgba(255, 140, 0, 0.08);
    color: #FF8C00;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.15s ease;
    flex-shrink: 0;
    padding: 10px;
  }

  .arrow:hover {
    background: rgba(255, 140, 0, 0.2);
    transform: scale(1.1);
  }

  .arrow:active {
    transform: scale(0.95);
  }

  .fighter-display {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    flex: 1;
    min-height: 0;
    width: 210px;
    position: relative;
    overflow: hidden;
  }

  .fighter-model {
    width: 100%;
    flex: 1;
    min-height: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1);
  }

  .fighter-model.slide-left {
    animation: slideFromRight 0.3s ease-out;
  }

  .fighter-model.slide-right {
    animation: slideFromLeft 0.3s ease-out;
  }

  @keyframes slideFromRight {
    0% { transform: translateX(60px); opacity: 0; }
    100% { transform: translateX(0); opacity: 1; }
  }

  @keyframes slideFromLeft {
    0% { transform: translateX(-60px); opacity: 0; }
    100% { transform: translateX(0); opacity: 1; }
  }

  .fighter-platform {
    width: 160px;
    height: 6px;
    background: linear-gradient(90deg, transparent, #FF8C00, transparent);
    border-radius: 50%;
    opacity: 0.5;
    margin-top: -4px;
  }

  .name-plate {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.1rem;
    padding: 0.4rem 1.2rem;
    border: 2px solid #FF8C00;
    border-radius: 8px;
    background: rgba(255, 140, 0, 0.06);
    flex-shrink: 0;
    margin-top: 0.3rem;
  }

  .fighter-name {
    font-size: 1.1rem;
    font-weight: 800;
    color: #fff;
    text-transform: uppercase;
    letter-spacing: 0.08em;
  }

  .fighter-sub {
    font-size: 0.85rem;
    color: #FF8C00;
    opacity: 0.8;
  }

  .roster-dots {
    display: flex;
    gap: 0.6rem;
    justify-content: center;
    flex-shrink: 0;
    margin-top: 0.3rem;
  }

  .roster-dot {
    width: 14px;
    height: 14px;
    border-radius: 2px;
    border: 1px solid #444;
    background: #1a1a1a;
    cursor: pointer;
    transition: all 0.15s ease;
    padding: 0;
  }

  .roster-dot.active {
    background: #FF8C00;
    border-color: #FF8C00;
    box-shadow: 0 0 6px rgba(255, 140, 0, 0.5);
  }

  .roster-dot:hover:not(.active) {
    border-color: #FF8C00;
  }

  .select-btn {
    padding: 0.8rem 3rem;
    border: none;
    border-radius: 14px;
    background: linear-gradient(135deg, #FF8C00, #FF6200);
    color: #fff;
    font-size: 1.1rem;
    font-weight: 700;
    cursor: pointer;
    transition: all 0.15s ease;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    font-family: inherit;
    box-shadow: 0 4px 16px rgba(255, 140, 0, 0.3);
    flex-shrink: 0;
    margin-top: 0.3rem;
    width: 100%;
    max-width: 320px;
  }

  .select-btn:hover {
    transform: scale(1.04);
  }

  .select-btn:active {
    transform: scale(0.97);
  }

  .select-btn:disabled {
    opacity: 0.6;
    cursor: wait;
  }

  .advanced-toggle {
    display: flex;
    align-items: center;
    gap: 0.4rem;
    background: transparent;
    border: none;
    color: #888;
    font-size: 0.9rem;
    cursor: pointer;
    padding: 0.4rem 1rem;
    font-family: inherit;
  }

  .advanced-toggle:hover {
    color: #FF8C00;
  }

  .gear-icon {
    width: 16px;
    height: 16px;
  }

  .advanced-section {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.8rem;
    width: 100%;
    max-width: 350px;
    padding: 1rem;
    border: 1px solid #333;
    border-radius: 12px;
    background: #0d0d0d;
  }

  .slider-label {
    font-size: 1.8rem;
    font-weight: 700;
    color: #FF8C00;
  }

  .slider {
    width: 100%;
    accent-color: #FF8C00;
    height: 8px;
  }

  .confirm-btn {
    padding: 0.7rem 2rem;
    border: none;
    border-radius: 12px;
    background: linear-gradient(135deg, #FF8C00, #FF6200);
    color: #fff;
    font-size: 1rem;
    font-weight: 600;
    cursor: pointer;
    font-family: inherit;
  }

  .confirm-btn:hover {
    transform: scale(1.03);
  }

  .back-btn {
    padding: 0.4rem 1.5rem;
    border: none;
    border-radius: 10px;
    background: transparent;
    color: #666;
    font-size: 0.9rem;
    cursor: pointer;
    margin-bottom: 0.3rem;
    font-family: inherit;
    flex-shrink: 0;
  }

  .back-btn:hover {
    color: #FF8C00;
  }
</style>
