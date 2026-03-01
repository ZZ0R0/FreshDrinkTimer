// FreshDrinkTimer — i18n translation keys type
// All keys that every locale must implement.

export interface Translations {
  // App
  app_name: string;
  loading: string;
  notif_warning: string;

  // Home
  home_tagline: string;
  home_start: string;
  home_footer: string;
  home_active_timers: string;
  home_view_timers: string;

  // Container step
  step_container_title: string;
  section_cans: string;
  section_bottles: string;
  section_material: string;
  material_glass: string;
  material_plastic: string;
  can_33: string;
  can_50: string;
  bottle_25: string;
  bottle_33: string;
  bottle_75: string;
  bottle_100: string;
  bottle_125: string;
  bottle_150: string;

  // Mode step
  step_mode_title: string;
  mode_fridge: string;
  mode_freezer: string;
  mode_deep_freezer: string;
  mode_ice_bath: string;
  warning_glass_freezer: string;

  // Temperature step
  step_temp_title: string;
  temp_room: string;
  temp_outdoor: string;
  temp_already_cold: string;
  temp_weather_label: string;
  temp_loading_weather: string;
  advanced: string;
  hide: string;
  validate_temp: string;

  // Target step
  step_target_title: string;
  target_fresh: string;
  target_very_fresh: string;
  target_icy: string;
  target_impossible: string;
  target_already_cold: string;
  target_suggest_freezer: string;
  target_suggest_deep: string;
  target_min_reached: string;
  calculating: string;

  // Result step
  step_result_title: string;
  result_estimated_time: string;
  start_timer: string;
  starting: string;

  // Timer
  timer_in_progress: string;
  timer_finish_at: string;
  timer_stop: string;
  timer_snooze: string;
  timer_done_title: string;
  timer_done_sub: string;
  timer_done_ack: string;
  timer_name: string;

  // Timer list
  timer_list_title: string;
  timer_list_empty: string;
  timer_new: string;

  // Notifications
  notif_title: string;
  notif_body: string;
  notif_body_voice: string;

  // Navigation
  back: string;

  // Settings
  language: string;
}

export type LocaleCode = 'en' | 'fr' | 'it' | 'es' | 'pt' | 'de' | 'nl' | 'zh' | 'ru' | 'pl';

export interface LocaleInfo {
  code: LocaleCode;
  name: string;          // Native name
  englishName: string;
}

export const AVAILABLE_LOCALES: LocaleInfo[] = [
  { code: 'en', name: 'English', englishName: 'English' },
  { code: 'fr', name: 'Français', englishName: 'French' },
  { code: 'it', name: 'Italiano', englishName: 'Italian' },
  { code: 'es', name: 'Español', englishName: 'Spanish' },
  { code: 'pt', name: 'Português', englishName: 'Portuguese' },
  { code: 'de', name: 'Deutsch', englishName: 'German' },
  { code: 'nl', name: 'Nederlands', englishName: 'Dutch' },
  { code: 'zh', name: '中文', englishName: 'Chinese' },
  { code: 'ru', name: 'Русский', englishName: 'Russian' },
  { code: 'pl', name: 'Polski', englishName: 'Polish' },
];
