// FreshDrinkTimer — English translations (default)
import type { Translations } from './types.js';

const en: Translations = {
  // App
  app_name: 'FreshDrinkTimer',
  loading: 'Loading…',
  notif_warning: 'Notifications are disabled. Keep the app open to see the timer.',

  // Home screen
  home_tagline: 'Your drink, at the perfect temperature.',
  home_start: "Let's go!",
  home_footer: 'Pick your drink, set the temperature,\nand we handle the rest.',
  home_active_timers: '{count} active timer(s)',
  home_view_timers: 'View timers',

  // Wizard — Container step (now first)
  step_container_title: "What's your drink?",
  section_cans: 'Cans',
  section_bottles: 'Bottles',
  section_material: 'Material',
  material_glass: 'Glass',
  material_plastic: 'Plastic',
  can_33: 'Can 33 cl',
  can_50: 'Can 50 cl',
  bottle_25: 'Bottle 25 cl',
  bottle_33: 'Bottle 33 cl',
  bottle_75: 'Bottle 75 cl',
  bottle_100: 'Bottle 1 L',
  bottle_125: 'Bottle 1.25 L',
  bottle_150: 'Bottle 1.5 L',

  // Wizard — Mode step
  step_mode_title: 'Where do you put it?',
  mode_fridge: 'Fridge',
  mode_freezer: 'Freezer',
  mode_deep_freezer: 'Deep Freezer',
  mode_ice_bath: 'Ice Bath',
  warning_glass_freezer: 'Warning: glass bottle in a freezer — risk of breakage!',

  // Wizard — Temperature step
  step_temp_title: 'Current temperature?',
  temp_room: 'Room',
  temp_outdoor: 'Outdoor',
  temp_already_cold: 'Already in fridge',
  temp_weather_label: '(weather)',
  temp_loading_weather: 'Loading…',
  advanced: 'Advanced',
  hide: 'Hide',
  validate_temp: 'Confirm {temp}°C',

  // Wizard — Target step
  step_target_title: 'How cold do you want it?',
  target_fresh: 'Fresh',
  target_very_fresh: 'Very fresh',
  target_icy: 'Icy',
  target_impossible: "Can't reach this in this mode!",
  target_already_cold: 'Already cold enough!',
  target_suggest_freezer: 'Try the freezer',
  target_suggest_deep: 'Try the deep freezer',
  target_min_reached: 'Minimum temperature reached',
  calculating: 'Calculating…',

  // Wizard — Result step
  step_result_title: 'Ready to go!',
  result_estimated_time: 'Estimated cooling time',
  start_timer: 'Start timer',
  starting: 'Starting…',

  // Timer screen
  timer_in_progress: 'Cooling…',
  timer_finish_at: 'Estimated finish: {time}',
  timer_stop: 'STOP',
  timer_snooze: '+2 min',
  timer_done_title: "It's ready!",
  timer_done_sub: 'Your drink is at the perfect temperature',
  timer_done_ack: 'Great, thanks!',
  timer_name: 'Timer {n}',

  // Timer list
  timer_list_title: 'Active timers',
  timer_list_empty: 'No active timers',
  timer_new: 'New timer',

  // Notifications
  notif_title: 'FreshDrinkTimer',
  notif_body: 'Your drink is ready! Go get it before it freezes!',
  notif_body_voice: 'Your drinks are cold',

  // Navigation
  back: 'Back',

  // Settings / Language
  language: 'Language',
};

export default en;
