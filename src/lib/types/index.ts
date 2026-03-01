// FreshDrinkTimer — Shared types (mirrors Rust domain)
import type { Translations } from '../i18n/types.js';

export type CoolingMode = 'Fridge' | 'Freezer' | 'DeepFreezer' | 'IceBath';
export type ContainerType = 'Can' | 'Bottle';
export type Material = 'Aluminum' | 'Glass' | 'Plastic';

export interface CoolingRequest {
  mode: CoolingMode;
  container_type: ContainerType;
  volume_liters: number;
  material: Material;
  t_start_c: number;
  t_target_c: number;
  k_user: number;
}

export interface Warning {
  level: 'Info' | 'Caution' | 'Danger';
  message: string;
}

export interface DebugInfo {
  tau_seconds: number;
  c_total: number;
  h_a: number;
  t_freeze_safe_seconds: number | null;
}

export interface CoolingResult {
  seconds_to_target: number;
  warnings: Warning[];
  debug_info: DebugInfo | null;
}

export interface ActiveTimer {
  id: string;
  notificationId: number;
  tFinishUnixMs: number;
  request: CoolingRequest;
  secondsToTarget: number;
  warnings: Warning[];
  createdAt: number;
  label?: string;
}

export interface UserSettings {
  kUser: number;
  lastMode: CoolingMode | null;
  lastContainerType: ContainerType | null;
  lastVolume: number | null;
  lastMaterial: Material | null;
  preferredTarget: 'fresh' | 'very_fresh' | 'icy';
  locale: string;
}

export const DEFAULT_USER_SETTINGS: UserSettings = {
  kUser: 1.0,
  lastMode: null,
  lastContainerType: null,
  lastVolume: null,
  lastMaterial: null,
  preferredTarget: 'very_fresh',
  locale: 'en',
};

// Wizard step type (container first, then mode)
export type WizardStep = 'container' | 'mode' | 'temperature' | 'target' | 'result';

export type AppScreen = 'home' | 'wizard' | 'timer' | 'timers';

// Mode presets — labels from i18n
export interface ModePreset {
  mode: CoolingMode;
  i18nKey: keyof Translations;
  tempLabel: string;
}

export const MODE_PRESETS: ModePreset[] = [
  { mode: 'Fridge', i18nKey: 'mode_fridge', tempLabel: '~4°C' },
  { mode: 'Freezer', i18nKey: 'mode_freezer', tempLabel: '~-12°C' },
  { mode: 'DeepFreezer', i18nKey: 'mode_deep_freezer', tempLabel: '~-18°C' },
];

// Container presets — labels from i18n
export interface ContainerPreset {
  type: ContainerType;
  volume: number;
  i18nKey: keyof Translations;
  defaultMaterial: Material;
  showMaterialChoice: boolean;
}

export const CONTAINER_PRESETS: ContainerPreset[] = [
  { type: 'Can', volume: 0.33, i18nKey: 'can_33', defaultMaterial: 'Aluminum', showMaterialChoice: false },
  { type: 'Can', volume: 0.50, i18nKey: 'can_50', defaultMaterial: 'Aluminum', showMaterialChoice: false },
  { type: 'Bottle', volume: 0.25, i18nKey: 'bottle_25', defaultMaterial: 'Glass', showMaterialChoice: true },
  { type: 'Bottle', volume: 0.33, i18nKey: 'bottle_33', defaultMaterial: 'Glass', showMaterialChoice: true },
  { type: 'Bottle', volume: 0.75, i18nKey: 'bottle_75', defaultMaterial: 'Glass', showMaterialChoice: true },
  { type: 'Bottle', volume: 1.00, i18nKey: 'bottle_100', defaultMaterial: 'Glass', showMaterialChoice: true },
  { type: 'Bottle', volume: 1.25, i18nKey: 'bottle_125', defaultMaterial: 'Glass', showMaterialChoice: true },
  { type: 'Bottle', volume: 1.50, i18nKey: 'bottle_150', defaultMaterial: 'Plastic', showMaterialChoice: true },
];

// Temperature presets for start — labels from i18n
export interface TempStartPreset {
  i18nKey: keyof Translations;
  tempC: number;
  isWeather?: boolean;
}

export const TEMP_START_PRESETS: TempStartPreset[] = [
  { i18nKey: 'temp_room', tempC: 22 },
  { i18nKey: 'temp_outdoor', tempC: 15, isWeather: true },
  { i18nKey: 'temp_already_cold', tempC: 8 },
];

// Temperature target presets — labels from i18n
export interface TempTargetPreset {
  key: 'fresh' | 'very_fresh' | 'icy';
  i18nKey: keyof Translations;
  tempC: number;
}

export const TEMP_TARGET_PRESETS: TempTargetPreset[] = [
  { key: 'fresh', i18nKey: 'target_fresh', tempC: 8 },
  { key: 'very_fresh', i18nKey: 'target_very_fresh', tempC: 5 },
  { key: 'icy', i18nKey: 'target_icy', tempC: 2 },
];

// Environment temps (must match Rust)
export const ENV_TEMPS: Record<CoolingMode, number> = {
  Fridge: 4,
  Freezer: -12,
  DeepFreezer: -18,
  IceBath: 0,
};
