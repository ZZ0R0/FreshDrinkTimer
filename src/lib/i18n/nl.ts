// FreshDrinkTimer — Dutch translations
import type { Translations } from './types.js';

const nl: Translations = {
  app_name: 'FreshDrinkTimer',
  loading: 'Laden…',
  notif_warning: 'Meldingen zijn uitgeschakeld. Houd de app open.',

  home_tagline: 'Je drankje, op de perfecte temperatuur.',
  home_start: 'Laten we gaan!',
  home_footer: 'Kies je drankje, stel de temperatuur in,\nen wij doen de rest.',
  home_active_timers: '{count} actieve timer(s)',
  home_view_timers: 'Timers bekijken',

  step_container_title: 'Wat drink je?',
  section_cans: 'Blikjes',
  section_bottles: 'Flessen',
  section_material: 'Materiaal',
  material_glass: 'Glas',
  material_plastic: 'Plastic',
  can_33: 'Blikje 33 cl',
  can_50: 'Blikje 50 cl',
  bottle_25: 'Fles 25 cl',
  bottle_33: 'Fles 33 cl',
  bottle_75: 'Fles 75 cl',
  bottle_100: 'Fles 1 L',
  bottle_125: 'Fles 1,25 L',
  bottle_150: 'Fles 1,5 L',

  step_mode_title: 'Waar zet je het neer?',
  mode_fridge: 'Koelkast',
  mode_freezer: 'Vriezer',
  mode_deep_freezer: 'Diepvriezer',
  mode_ice_bath: 'IJsbad',
  warning_glass_freezer: 'Let op: glazen fles in de vriezer — breukrisico!',

  step_temp_title: 'Wat is de huidige temperatuur?',
  temp_room: 'Kamer',
  temp_outdoor: 'Buiten',
  temp_already_cold: 'Al in de koelkast',
  temp_weather_label: '(weer)',
  temp_loading_weather: 'Laden…',
  advanced: 'Geavanceerd',
  hide: 'Verbergen',
  validate_temp: '{temp}°C bevestigen',

  step_target_title: 'Hoe koud wil je het?',
  target_fresh: 'Fris',
  target_very_fresh: 'Heel fris',
  target_icy: 'IJskoud',
  target_impossible: 'Niet mogelijk in deze modus!',
  target_already_cold: 'Al koud genoeg!',
  target_suggest_freezer: 'Probeer de vriezer',
  target_suggest_deep: 'Probeer de diepvriezer',
  target_min_reached: 'Minimale temperatuur bereikt',
  calculating: 'Berekenen…',

  step_result_title: 'Klaar om te gaan!',
  result_estimated_time: 'Geschatte koeltijd',
  start_timer: 'Timer starten',
  starting: 'Starten…',

  timer_in_progress: 'Bezig…',
  timer_finish_at: 'Verwacht einde: {time}',
  timer_stop: 'STOP',
  timer_snooze: '+2 min',
  timer_done_title: 'Klaar!',
  timer_done_sub: 'Je drankje heeft de perfecte temperatuur',
  timer_done_ack: 'Super, bedankt!',
  timer_name: 'Timer {n}',

  timer_list_title: 'Actieve timers',
  timer_list_empty: 'Geen actieve timers',
  timer_new: 'Nieuwe timer',

  notif_title: 'FreshDrinkTimer',
  notif_body: 'Je drankje is klaar! Haal het op voordat het bevriest!',
  notif_body_voice: 'Je drankjes zijn koud',

  back: 'Terug',
  language: 'Taal',
};

export default nl;
