<script lang="ts">
  import StepMode from './StepMode.svelte';
  import StepContainer from './StepContainer.svelte';
  import StepTemperature from './StepTemperature.svelte';
  import StepTarget from './StepTarget.svelte';
  import StepResult from './StepResult.svelte';
  import { appState } from '../stores/appState.svelte.js';

  // Progress indicator
  const steps = ['container', 'mode', 'temperature', 'target', 'result'] as const;
  let stepIndex = $derived(steps.indexOf(appState.wizardStep));
</script>

<div class="wizard">
  <!-- Progress dots -->
  <div class="progress">
    {#each steps as _step, i}
      <div
        class="dot"
        class:active={i === stepIndex}
        class:done={i < stepIndex}
      ></div>
    {/each}
  </div>

  <!-- Step content -->
  <div class="step-content">
    {#if appState.wizardStep === 'container'}
      <StepContainer />
    {:else if appState.wizardStep === 'mode'}
      <StepMode />
    {:else if appState.wizardStep === 'temperature'}
      <StepTemperature />
    {:else if appState.wizardStep === 'target'}
      <StepTarget />
    {:else if appState.wizardStep === 'result'}
      <StepResult />
    {/if}
  </div>
</div>

<style>
  .wizard {
    display: flex;
    flex-direction: column;
    align-items: center;
    width: 100%;
    height: 100%;
    overflow: hidden;
  }

  .progress {
    display: flex;
    gap: 0.6rem;
    padding: 0.6rem;
    justify-content: center;
    flex-shrink: 0;
  }

  .dot {
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: #333;
    transition: all 0.3s ease;
  }

  .dot.active {
    background: #FF8C00;
    transform: scale(1.3);
    box-shadow: 0 0 8px rgba(255, 140, 0, 0.5);
  }

  .dot.done {
    background: #FF8C00;
    opacity: 0.5;
  }

  .step-content {
    flex: 1;
    width: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    overflow-y: auto;
    overflow-x: hidden;
    min-height: 0;
  }
</style>
