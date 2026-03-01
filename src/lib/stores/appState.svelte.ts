// FreshDrinkTimer — App store (Svelte 5 runes)
import { type ActiveTimer, type UserSettings, type AppScreen, type WizardStep, type CoolingMode, type ContainerType, type Material, type CoolingResult, DEFAULT_USER_SETTINGS } from '../types/index.js';

// ── App state ───────────────────────────────────────────────────────

// Current screen
let screen = $state<AppScreen>('home');

// Wizard state
let wizardStep = $state<WizardStep>('container');
let selectedMode = $state<CoolingMode | null>(null);
let selectedContainerType = $state<ContainerType | null>(null);
let selectedVolume = $state<number | null>(null);
let selectedMaterial = $state<Material | null>(null);
let tStartC = $state<number | null>(null);
let tTargetC = $state<number | null>(null);

// Result
let coolingResult = $state<CoolingResult | null>(null);

// Multi-timer support
let activeTimers = $state<ActiveTimer[]>([]);
let currentTimerIndex = $state(0);

// Settings
let userSettings = $state<UserSettings>({ ...DEFAULT_USER_SETTINGS });

// Weather temperature (cached)
let weatherTemp = $state<number | null>(null);

// Show advanced controls
let showAdvancedStart = $state(false);
let showAdvancedTarget = $state(false);

// ── Export reactive getters/setters ─────────────────────────────────

export const appState = {
  get screen() { return screen; },
  set screen(v: AppScreen) { screen = v; },

  get wizardStep() { return wizardStep; },
  set wizardStep(v: WizardStep) { wizardStep = v; },

  get selectedMode() { return selectedMode; },
  set selectedMode(v: CoolingMode | null) { selectedMode = v; },

  get selectedContainerType() { return selectedContainerType; },
  set selectedContainerType(v: ContainerType | null) { selectedContainerType = v; },

  get selectedVolume() { return selectedVolume; },
  set selectedVolume(v: number | null) { selectedVolume = v; },

  get selectedMaterial() { return selectedMaterial; },
  set selectedMaterial(v: Material | null) { selectedMaterial = v; },

  get tStartC() { return tStartC; },
  set tStartC(v: number | null) { tStartC = v; },

  get tTargetC() { return tTargetC; },
  set tTargetC(v: number | null) { tTargetC = v; },

  get coolingResult() { return coolingResult; },
  set coolingResult(v: CoolingResult | null) { coolingResult = v; },

  // Multi-timer
  get activeTimers() { return activeTimers; },
  set activeTimers(v: ActiveTimer[]) { activeTimers = v; },

  get currentTimerIndex() { return currentTimerIndex; },
  set currentTimerIndex(v: number) { currentTimerIndex = v; },

  /** The currently viewed timer (convenience) */
  get currentTimer(): ActiveTimer | null {
    return activeTimers[currentTimerIndex] ?? null;
  },

  // Legacy single-timer compat
  get activeTimer(): ActiveTimer | null {
    return activeTimers[currentTimerIndex] ?? null;
  },
  set activeTimer(v: ActiveTimer | null) {
    if (v) {
      if (activeTimers.length === 0) {
        activeTimers = [v];
        currentTimerIndex = 0;
      } else {
        activeTimers[currentTimerIndex] = v;
        activeTimers = [...activeTimers]; // trigger reactivity
      }
    }
  },

  get userSettings() { return userSettings; },
  set userSettings(v: UserSettings) { userSettings = v; },

  get weatherTemp() { return weatherTemp; },
  set weatherTemp(v: number | null) { weatherTemp = v; },

  get showAdvancedStart() { return showAdvancedStart; },
  set showAdvancedStart(v: boolean) { showAdvancedStart = v; },

  get showAdvancedTarget() { return showAdvancedTarget; },
  set showAdvancedTarget(v: boolean) { showAdvancedTarget = v; },

  /** Add a new timer to the list */
  addTimer(timer: ActiveTimer) {
    activeTimers = [...activeTimers, timer];
    currentTimerIndex = activeTimers.length - 1;
  },

  /** Remove a timer by ID */
  removeTimer(id: string) {
    activeTimers = activeTimers.filter(t => t.id !== id);
    if (currentTimerIndex >= activeTimers.length) {
      currentTimerIndex = Math.max(0, activeTimers.length - 1);
    }
  },

  /** Update a timer in place */
  updateTimer(id: string, updater: (t: ActiveTimer) => ActiveTimer) {
    activeTimers = activeTimers.map(t => t.id === id ? updater(t) : t);
  },

  // Reset wizard to initial state
  resetWizard() {
    wizardStep = 'container';
    selectedMode = null;
    selectedContainerType = null;
    selectedVolume = null;
    selectedMaterial = null;
    tStartC = null;
    tTargetC = null;
    coolingResult = null;
    showAdvancedStart = false;
    showAdvancedTarget = false;
  },

  // Go to home
  goHome() {
    this.resetWizard();
    screen = activeTimers.length > 0 ? 'timers' : 'home';
  },
};
