<script lang="ts">
  import { appState } from '../stores/appState.svelte.js';
  import { CONTAINER_PRESETS, type ContainerPreset, type Material } from '../types/index.js';
  import { i18n } from '../i18n/index.svelte.js';
  import { buildCan, buildBottle } from '../utils/models3d.js';
  import Model3D from './Model3D.svelte';

  const allPresets = CONTAINER_PRESETS;
  let currentIndex = $state(0);
  let showMaterialPicker = $state(false);
  let animDir = $state<'left' | 'right' | ''>('');

  let current = $derived(allPresets[currentIndex]);

  function prev() {
    animDir = 'left';
    showMaterialPicker = false;
    currentIndex = (currentIndex - 1 + allPresets.length) % allPresets.length;
    setTimeout(() => { animDir = ''; }, 300);
  }

  function next() {
    animDir = 'right';
    showMaterialPicker = false;
    currentIndex = (currentIndex + 1) % allPresets.length;
    setTimeout(() => { animDir = ''; }, 300);
  }

  function selectCurrent() {
    const preset = current;
    appState.selectedContainerType = preset.type;
    appState.selectedVolume = preset.volume;
    appState.selectedMaterial = preset.defaultMaterial;

    if (preset.showMaterialChoice) {
      showMaterialPicker = true;
    } else {
      showMaterialPicker = false;
      appState.wizardStep = 'mode';
    }
  }

  function selectMaterial(mat: Material) {
    appState.selectedMaterial = mat;
    appState.wizardStep = 'mode';
  }

  function goBack() {
    appState.goHome();
  }

  function getBuilder(preset: ContainerPreset): () => import('three').Object3D {
    const volumeCl = preset.volume * 100;
    if (preset.type === 'Can') {
      return () => buildCan(volumeCl);
    }
    return () => buildBottle(volumeCl);
  }
</script>

<div class="step">
  <h2 class="step-title">{i18n.t('step_container_title')}</h2>

  <div class="carousel-stage">
    <button class="arrow arrow-left" onclick={prev} aria-label="Previous">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
        <polyline points="15,4 7,12 15,20"/>
      </svg>
    </button>

    <div class="fighter-display">
      <div class="fighter-model" class:slide-left={animDir === 'left'} class:slide-right={animDir === 'right'}>
        {#key currentIndex}
          <Model3D builder={getBuilder(current)} size={200} cameraDistance={3.2} cameraY={0.3} />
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
    <div class="fighter-type">
      <svg class="type-icon" viewBox="0 0 24 24" fill="none" stroke="#FF8C00" stroke-width="1.5">
        {#if current.type === 'Can'}
          <rect x="6" y="3" width="12" height="18" rx="2"/>
          <ellipse cx="12" cy="4" rx="5" ry="1.5"/>
          <ellipse cx="12" cy="20" rx="5" ry="1.5"/>
        {:else}
          <path d="M9,2 h6 v4 l3,4 v10 a2,2 0 0 1 -2,2 h-8 a2,2 0 0 1 -2,-2 v-10 l3,-4 z"/>
        {/if}
      </svg>
      {current.type}
    </div>
  </div>

  <div class="roster-dots">
    {#each allPresets as _, i}
      <button
        class="roster-dot"
        class:active={i === currentIndex}
        onclick={() => { showMaterialPicker = false; currentIndex = i; }}
      ></button>
    {/each}
  </div>

  <button class="select-btn" onclick={selectCurrent}>
    {i18n.t('home_start')}
  </button>

  {#if showMaterialPicker}
    <div class="material-section">
      <div class="section-label">{i18n.t('section_material')}</div>
      <div class="material-row">
        <button
          class="material-btn"
          class:selected={appState.selectedMaterial === 'Glass'}
          onclick={() => selectMaterial('Glass')}
        >
          <svg class="mat-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <path d="M8,2 h8 l1,6 v10 a3,3 0 0 1-3,3 h-4 a3,3 0 0 1-3,-3 v-10 z"/>
            <ellipse cx="12" cy="8" rx="4" ry="1.2" opacity="0.4"/>
          </svg>
          {i18n.t('material_glass')}
        </button>
        <button
          class="material-btn"
          class:selected={appState.selectedMaterial === 'Plastic'}
          onclick={() => selectMaterial('Plastic')}
        >
          <svg class="mat-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <path d="M7,3 h10 v2 l2,3 v10 a2,2 0 0 1-2,2 h-10 a2,2 0 0 1-2,-2 v-10 l2,-3 z"/>
            <path d="M9,12 l6,0" opacity="0.4"/>
            <path d="M9,15 l6,0" opacity="0.4"/>
          </svg>
          {i18n.t('material_plastic')}
        </button>
      </div>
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
    position: relative;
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
    width: 140px;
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

  .fighter-type {
    font-size: 0.8rem;
    color: #FF8C00;
    opacity: 0.8;
    display: flex;
    align-items: center;
    gap: 0.3rem;
  }

  .type-icon {
    width: 18px;
    height: 18px;
  }

  .roster-dots {
    display: flex;
    gap: 0.5rem;
    justify-content: center;
    flex-shrink: 0;
    margin-top: 0.3rem;
  }

  .roster-dot {
    width: 12px;
    height: 12px;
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

  .material-section {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.5rem;
    width: 100%;
  }

  .section-label {
    font-size: 0.85rem;
    color: #888;
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }

  .material-row {
    display: flex;
    gap: 0.8rem;
  }

  .material-btn {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.7rem 1.4rem;
    border: 2px solid #333;
    border-radius: 10px;
    background: #111;
    color: #ddd;
    font-size: 1rem;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.15s ease;
    font-family: inherit;
  }

  .material-btn:hover {
    border-color: #FF8C00;
  }

  .material-btn.selected {
    border-color: #FF8C00;
    background: rgba(255, 140, 0, 0.15);
    color: #FF8C00;
    box-shadow: 0 0 10px rgba(255, 140, 0, 0.2);
  }

  .mat-icon {
    width: 22px;
    height: 22px;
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
