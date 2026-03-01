<script lang="ts">
  import { appState } from '../stores/appState.svelte.js';
  import { i18n } from '../i18n/index.svelte.js';
  import { buildBeerGlass } from '../utils/models3d.js';
  import Model3D from './Model3D.svelte';

  function startWizard() {
    appState.resetWizard();
    appState.screen = 'wizard';
  }

  function viewTimers() {
    appState.screen = 'timers';
  }

  let timerCount = $derived(appState.activeTimers.length);
</script>

<div class="home">
  <div class="hero">
    <div class="logo-3d">
      <Model3D builder={() => buildBeerGlass()} size={120} cameraDistance={3.0} cameraY={0.3} />
    </div>
    <h1 class="app-title">FreshDrinkTimer</h1>
    <p class="app-sub">{i18n.t('home_tagline')}</p>
  </div>

  <button class="start-btn" onclick={startWizard}>
    {i18n.t('home_start')}
  </button>

  {#if timerCount > 0}
    <button class="timers-btn" onclick={viewTimers}>
      {i18n.t('home_active_timers', { count: timerCount })}
    </button>
  {/if}

  <div class="footer">
    <p class="footer-text">{i18n.t('home_footer')}</p>
  </div>
</div>

<style>
  .home {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    height: 100%;
    padding: 2rem 1rem;
    gap: 2rem;
  }

  .hero {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.5rem;
  }

  .logo-3d {
    animation: float 3s ease-in-out infinite;
  }

  @keyframes float {
    0%, 100% { transform: translateY(0); }
    50% { transform: translateY(-10px); }
  }

  .app-title {
    font-size: 2rem;
    font-weight: 800;
    color: #fff;
    margin: 0;
    background: linear-gradient(135deg, #FF8C00, #FF6200);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
  }

  .app-sub {
    font-size: 1rem;
    color: #888;
    margin: 0;
  }

  .start-btn {
    padding: 1.2rem 3rem;
    border: none;
    border-radius: 20px;
    background: linear-gradient(135deg, #FF8C00, #FF6200);
    color: #fff;
    font-size: 1.4rem;
    font-weight: 700;
    cursor: pointer;
    transition: all 0.2s ease;
    box-shadow: 0 4px 20px rgba(255, 140, 0, 0.35);
    font-family: inherit;
  }

  .start-btn:hover {
    transform: scale(1.05);
    box-shadow: 0 6px 24px rgba(255, 140, 0, 0.5);
  }

  .start-btn:active {
    transform: scale(0.98);
  }

  .timers-btn {
    padding: 0.8rem 2rem;
    border: 2px solid #FF8C00;
    border-radius: 14px;
    background: transparent;
    color: #FF8C00;
    font-size: 1.1rem;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s ease;
    font-family: inherit;
  }

  .timers-btn:hover {
    background: rgba(255, 140, 0, 0.1);
  }

  .footer {
    margin-top: 1rem;
  }

  .footer-text {
    font-size: 0.85rem;
    color: #555;
    text-align: center;
    margin: 0;
    line-height: 1.5;
  }
</style>
