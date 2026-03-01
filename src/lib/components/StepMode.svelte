<script lang="ts">
  import { appState } from '../stores/appState.svelte.js';
  import { MODE_PRESETS, type CoolingMode } from '../types/index.js';
  import { i18n } from '../i18n/index.svelte.js';
  import { buildFridge, buildFreezer, buildDeepFreezer } from '../utils/models3d.js';
  import Model3D from './Model3D.svelte';

  let currentIndex = $state(0);
  let animDir = $state<'left' | 'right' | ''>('');

  let current = $derived(MODE_PRESETS[currentIndex]);

  let showGlassWarning = $derived(
    appState.selectedMaterial === 'Glass' &&
    (current.mode === 'Freezer' || current.mode === 'DeepFreezer')
  );

  function prev() {
    animDir = 'left';
    currentIndex = (currentIndex - 1 + MODE_PRESETS.length) % MODE_PRESETS.length;
    setTimeout(() => { animDir = ''; }, 300);
  }

  function next() {
    animDir = 'right';
    currentIndex = (currentIndex + 1) % MODE_PRESETS.length;
    setTimeout(() => { animDir = ''; }, 300);
  }

  function selectCurrent() {
    appState.selectedMode = current.mode;
    appState.wizardStep = 'temperature';
  }

  function goBack() {
    appState.wizardStep = 'container';
  }

  const modeBuilders: Record<string, () => import('three').Object3D> = {
    Fridge: () => buildFridge(),
    Freezer: () => buildFreezer(),
    DeepFreezer: () => buildDeepFreezer(),
  };

  function getBuilder(mode: CoolingMode): () => import('three').Object3D {
    return modeBuilders[mode] ?? (() => buildFridge());
  }
</script>

<div class="step">
  <h2 class="step-title">{i18n.t('step_mode_title')}</h2>

  <div class="carousel-stage">
    <button class="arrow arrow-left" onclick={prev} aria-label="Previous">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
        <polyline points="15,4 7,12 15,20"/>
      </svg>
    </button>

    <div class="fighter-display">
      <div class="fighter-model" class:slide-left={animDir === 'left'} class:slide-right={animDir === 'right'}>
        {#key currentIndex}
          <Model3D builder={getBuilder(current.mode)} size={200} cameraDistance={4.0} cameraY={0.5} />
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
    <div class="fighter-sub">{current.tempLabel}</div>
  </div>

  <div class="roster-dots">
    {#each MODE_PRESETS as _, i}
      <button
        class="roster-dot"
        class:active={i === currentIndex}
        onclick={() => { currentIndex = i; }}
      ></button>
    {/each}
  </div>

  {#if showGlassWarning}
    <div class="warning-box danger">
      {i18n.t('warning_glass_freezer')}
    </div>
  {/if}

  <button class="select-btn" onclick={selectCurrent}>
    {i18n.t('home_start')}
  </button>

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

  .warning-box {
    padding: 0.8rem 1rem;
    border-radius: 12px;
    font-size: 0.95rem;
    font-weight: 600;
    text-align: center;
    max-width: 380px;
  }

  .warning-box.danger {
    background: rgba(244, 67, 54, 0.15);
    border: 2px solid #F44336;
    color: #ff8a80;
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

  .back-btn {
    padding: 0.4rem 1.5rem;
    border: none;
    border-radius: 10px;
    background: transparent;
    color: #666;
    font-size: 0.9rem;
    cursor: pointer;
    margin-top: 0.2rem;
    margin-bottom: 0.3rem;
    font-family: inherit;
    flex-shrink: 0;
  }

  .back-btn:hover {
    color: #FF8C00;
  }
</style>
