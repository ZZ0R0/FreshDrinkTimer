<script lang="ts">
  import { appState } from '../stores/appState.svelte.js';
  import { TEMP_TARGET_PRESETS, ENV_TEMPS } from '../types/index.js';
  import { invoke } from '@tauri-apps/api/core';
  import type { CoolingRequest, CoolingResult } from '../types/index.js';
  import { i18n } from '../i18n/index.svelte.js';
  import { buildFresh, buildVeryFresh, buildIcy } from '../utils/models3d.js';
  import Model3D from './Model3D.svelte';

  const presets = TEMP_TARGET_PRESETS;
  let currentIndex = $state(0);
  let animDir = $state<'left' | 'right' | ''>('');
  let errorMsg = $state<string | null>(null);
  let loading = $state(false);

  let current = $derived(presets[currentIndex]);

  // Frost intensity: 0 = fresh, 0.5 = very fresh, 1 = icy
  let frostLevel = $derived(currentIndex / Math.max(1, presets.length - 1));

  // Slider range depends on mode
  let sliderMin = $derived(
    appState.selectedMode
      ? Math.ceil(ENV_TEMPS[appState.selectedMode] + 1)
      : 0
  );
  let sliderMax = $derived(
    appState.selectedMode === 'Fridge' ? 15 : 10
  );
  let sliderValue = $state(5);

  function prev() {
    animDir = 'left';
    errorMsg = null;
    currentIndex = (currentIndex - 1 + presets.length) % presets.length;
    setTimeout(() => { animDir = ''; }, 300);
  }

  function next() {
    animDir = 'right';
    errorMsg = null;
    currentIndex = (currentIndex + 1) % presets.length;
    setTimeout(() => { animDir = ''; }, 300);
  }

  // Validation for presets
  function validateTarget(tempC: number): string | null {
    const mode = appState.selectedMode;
    const tStart = appState.tStartC;
    if (!mode || tStart === null) return i18n.t('target_impossible');

    const tEnv = ENV_TEMPS[mode];

    if (tempC <= tEnv + 0.2) {
      const suggestions: Record<string, string> = {
        Fridge: i18n.t('target_suggest_freezer'),
        Freezer: i18n.t('target_suggest_deep'),
        DeepFreezer: i18n.t('target_min_reached'),
        IceBath: i18n.t('target_min_reached'),
      };
      return `${i18n.t('target_impossible')} ${suggestions[mode] ?? ''}`;
    }

    if (tempC >= tStart - 0.2) {
      return i18n.t('target_already_cold');
    }

    return null;
  }

  let currentValidation = $derived(validateTarget(current.tempC));

  async function selectCurrent() {
    const validation = validateTarget(current.tempC);
    if (validation) {
      errorMsg = validation;
      return;
    }
    errorMsg = null;
    appState.tTargetC = current.tempC;
    await computeResult();
  }

  async function confirmAdvanced() {
    const validation = validateTarget(sliderValue);
    if (validation) {
      errorMsg = validation;
      return;
    }
    errorMsg = null;
    appState.tTargetC = sliderValue;
    await computeResult();
  }

  async function computeResult() {
    if (!appState.selectedMode || !appState.selectedContainerType ||
        appState.selectedVolume === null || !appState.selectedMaterial ||
        appState.tStartC === null || appState.tTargetC === null) {
      return;
    }

    loading = true;
    errorMsg = null;

    const request: CoolingRequest = {
      mode: appState.selectedMode,
      container_type: appState.selectedContainerType,
      volume_liters: appState.selectedVolume,
      material: appState.selectedMaterial,
      t_start_c: appState.tStartC,
      t_target_c: appState.tTargetC,
      k_user: appState.userSettings.kUser,
    };

    try {
      const result = await invoke<CoolingResult>('compute_cooling_time', { request });
      appState.coolingResult = result;
      appState.wizardStep = 'result';
    } catch (e) {
      errorMsg = String(e);
    } finally {
      loading = false;
    }
  }

  function goBack() {
    appState.wizardStep = 'temperature';
  }

  const targetBuilders: Record<string, () => import('three').Object3D> = {
    fresh: () => buildFresh(),
    very_fresh: () => buildVeryFresh(),
    icy: () => buildIcy(),
  };

  function getBuilder(key: string): () => import('three').Object3D {
    return targetBuilders[key] ?? (() => buildFresh());
  }

  // ── Snowflake canvas animation — intensity scales with frost level ──
  let canvasRef = $state<HTMLCanvasElement | null>(null);

  interface Flake {
    x: number; y: number; r: number;
    vy: number; vx: number;
    rot: number; rs: number; o: number;
  }

  $effect(() => {
    const canvas = canvasRef;
    if (!canvas) return;
    const parent = canvas.parentElement;
    if (!parent) return;
    canvas.width = parent.offsetWidth;
    canvas.height = parent.offsetHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const W = canvas.width;
    const H = canvas.height;

    // More flakes at higher frost level
    const numFlakes = Math.floor(20 + frostLevel * 60);
    const flakes: Flake[] = Array.from({ length: numFlakes }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      r: Math.random() * 5 + 2 + frostLevel * 3,
      vy: Math.random() * 1.2 + 0.3 + frostLevel * 0.5,
      vx: Math.random() * 0.4 - 0.2,
      rot: Math.random() * Math.PI * 2,
      rs: (Math.random() - 0.5) * 0.02,
      o: Math.random() * 0.2 + 0.05 + frostLevel * 0.15,
    }));

    function drawFlake(f: Flake) {
      ctx!.save();
      ctx!.translate(f.x, f.y);
      ctx!.rotate(f.rot);
      ctx!.strokeStyle = `rgba(255, 140, 0, ${f.o})`;
      ctx!.lineWidth = 1;
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI / 3) * i;
        const cx2 = Math.cos(a) * f.r;
        const sy2 = Math.sin(a) * f.r;
        ctx!.beginPath();
        ctx!.moveTo(0, 0);
        ctx!.lineTo(cx2, sy2);
        ctx!.stroke();
        const bx = Math.cos(a) * f.r * 0.6;
        const by = Math.sin(a) * f.r * 0.6;
        ctx!.beginPath();
        ctx!.moveTo(bx, by);
        ctx!.lineTo(bx + Math.cos(a + 0.7) * f.r * 0.25, by + Math.sin(a + 0.7) * f.r * 0.25);
        ctx!.stroke();
        ctx!.beginPath();
        ctx!.moveTo(bx, by);
        ctx!.lineTo(bx + Math.cos(a - 0.7) * f.r * 0.25, by + Math.sin(a - 0.7) * f.r * 0.25);
        ctx!.stroke();
      }
      ctx!.restore();
    }

    let animId: number;
    function loop() {
      ctx!.clearRect(0, 0, W, H);
      for (const f of flakes) {
        drawFlake(f);
        f.y += f.vy;
        f.x += f.vx + Math.sin(f.y * 0.008) * 0.4;
        f.rot += f.rs;
        if (f.y > H + 10) { f.y = -10; f.x = Math.random() * W; }
        if (f.x > W + 5) f.x = -5;
        if (f.x < -5) f.x = W + 5;
      }
      animId = requestAnimationFrame(loop);
    }
    loop();
    return () => cancelAnimationFrame(animId);
  });
</script>

<div class="step" style="--frost: {frostLevel}">
  <canvas class="snow-canvas" bind:this={canvasRef}></canvas>

  <!-- Frost overlay that intensifies with coldness -->
  <div class="frost-overlay"></div>

  <div class="step-inner">
    <h2 class="step-title">{i18n.t('step_target_title')}</h2>

    <div class="carousel-stage">
      <button class="arrow arrow-left" onclick={prev} aria-label="Previous">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
          <polyline points="15,4 7,12 15,20"/>
        </svg>
      </button>

      <div class="fighter-display">
        <div class="fighter-model" class:slide-left={animDir === 'left'} class:slide-right={animDir === 'right'}>
          {#key currentIndex}
            <Model3D builder={getBuilder(current.key)} size={200} cameraDistance={3.8} cameraY={0.5} />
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
      <div class="fighter-sub">{current.tempC}°C</div>
    </div>

    <div class="roster-dots">
      {#each presets as _, i}
        <button
          class="roster-dot"
          class:active={i === currentIndex}
          onclick={() => { currentIndex = i; errorMsg = null; }}
        ></button>
      {/each}
    </div>

    {#if currentValidation}
      <div class="validation-hint">{currentValidation}</div>
    {/if}

    {#if errorMsg}
      <div class="error-box">{errorMsg}</div>
    {/if}

    <button class="select-btn" onclick={selectCurrent} disabled={loading || !!currentValidation}>
      {#if loading}{i18n.t('calculating')}{:else}{i18n.t('home_start')}{/if}
    </button>

    <button class="advanced-toggle" onclick={() => appState.showAdvancedTarget = !appState.showAdvancedTarget}>
      <svg class="gear-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
        <circle cx="12" cy="12" r="3"/>
        <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>
      </svg>
      {appState.showAdvancedTarget ? i18n.t('hide') : i18n.t('advanced')}
    </button>

    {#if appState.showAdvancedTarget}
      <div class="advanced-section">
        <div class="slider-label">{sliderValue}°C</div>
        <input
          type="range"
          min={sliderMin}
          max={sliderMax}
          step="1"
          bind:value={sliderValue}
          class="slider"
        />
        <button class="confirm-btn" onclick={confirmAdvanced} disabled={loading}>
          {#if loading}{i18n.t('calculating')}{:else}{i18n.t('validate_temp', { temp: sliderValue })}{/if}
        </button>
      </div>
    {/if}

    <button class="back-btn" onclick={goBack}>← {i18n.t('back')}</button>
  </div>
</div>

<style>
  .step {
    position: relative;
    overflow: hidden;
    width: 100%;
    height: 100%;
  }

  .snow-canvas {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
    z-index: 0;
  }

  /* Frost overlay — edges get icier as frostLevel increases */
  .frost-overlay {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
    z-index: 1;
    border-radius: 0;
    box-shadow: inset 0 0 calc(var(--frost) * 80px) calc(var(--frost) * 30px) rgba(255, 140, 0, calc(var(--frost) * 0.06));
    transition: box-shadow 0.5s ease;
  }

  .step-inner {
    position: relative;
    z-index: 2;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0;
    padding: 0.5rem 1rem;
    height: 100%;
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

  .validation-hint {
    padding: 0.6rem 1rem;
    border-radius: 10px;
    background: rgba(255, 140, 0, 0.08);
    border: 1px solid rgba(255, 140, 0, 0.3);
    color: #FFB74D;
    font-size: 0.85rem;
    font-weight: 500;
    text-align: center;
    max-width: 380px;
  }

  .error-box {
    padding: 0.8rem 1rem;
    border-radius: 12px;
    background: rgba(255, 140, 0, 0.1);
    border: 2px solid #FF8C00;
    color: #FFB74D;
    font-size: 0.95rem;
    font-weight: 600;
    text-align: center;
    max-width: 380px;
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

  .select-btn:hover:not(:disabled) {
    transform: scale(1.04);
  }

  .select-btn:active:not(:disabled) {
    transform: scale(0.97);
  }

  .select-btn:disabled {
    opacity: 0.5;
    cursor: not-allowed;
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

  .confirm-btn:disabled {
    opacity: 0.6;
    cursor: wait;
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
