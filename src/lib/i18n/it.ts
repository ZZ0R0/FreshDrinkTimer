// FreshDrinkTimer — Italian translations
import type { Translations } from './types.js';

const it: Translations = {
  app_name: 'FreshDrinkTimer',
  loading: 'Caricamento…',
  notif_warning: 'Le notifiche sono disattivate. Tieni l\'app aperta.',

  home_tagline: 'La tua bevanda, alla temperatura perfetta.',
  home_start: 'Iniziamo!',
  home_footer: 'Scegli la tua bevanda, imposta la temperatura,\ne al resto pensiamo noi.',
  home_active_timers: '{count} timer attivo/i',
  home_view_timers: 'Vedi i timer',

  step_container_title: 'Cosa stai bevendo?',
  section_cans: 'Lattine',
  section_bottles: 'Bottiglie',
  section_material: 'Materiale',
  material_glass: 'Vetro',
  material_plastic: 'Plastica',
  can_33: 'Lattina 33 cl',
  can_50: 'Lattina 50 cl',
  bottle_25: 'Bottiglia 25 cl',
  bottle_33: 'Bottiglia 33 cl',
  bottle_75: 'Bottiglia 75 cl',
  bottle_100: 'Bottiglia 1 L',
  bottle_125: 'Bottiglia 1,25 L',
  bottle_150: 'Bottiglia 1,5 L',

  step_mode_title: 'Dove la metti?',
  mode_fridge: 'Frigo',
  mode_freezer: 'Freezer',
  mode_deep_freezer: 'Congelatore',
  mode_ice_bath: 'Bagno di ghiaccio',
  warning_glass_freezer: 'Attenzione: bottiglia in vetro nel congelatore — rischio rottura!',

  step_temp_title: 'A che temperatura è ora?',
  temp_room: 'Ambiente',
  temp_outdoor: 'Esterno',
  temp_already_cold: 'Già in frigo',
  temp_weather_label: '(meteo)',
  temp_loading_weather: 'Caricamento…',
  advanced: 'Avanzato',
  hide: 'Nascondi',
  validate_temp: 'Conferma {temp}°C',

  step_target_title: 'Come la vuoi?',
  target_fresh: 'Fresca',
  target_very_fresh: 'Molto fresca',
  target_icy: 'Ghiacciata',
  target_impossible: 'Impossibile in questa modalità!',
  target_already_cold: 'È già abbastanza fredda!',
  target_suggest_freezer: 'Prova il freezer',
  target_suggest_deep: 'Prova il congelatore',
  target_min_reached: 'Temperatura minima raggiunta',
  calculating: 'Calcolo…',

  step_result_title: 'Tutto pronto!',
  result_estimated_time: 'Tempo stimato di raffreddamento',
  start_timer: 'Avvia il timer',
  starting: 'Avvio…',

  timer_in_progress: 'In corso…',
  timer_finish_at: 'Fine prevista: {time}',
  timer_stop: 'STOP',
  timer_snooze: '+2 min',
  timer_done_title: 'È pronto!',
  timer_done_sub: 'La tua bevanda è alla temperatura perfetta',
  timer_done_ack: 'Ottimo, grazie!',
  timer_name: 'Timer {n}',

  timer_list_title: 'Timer attivi',
  timer_list_empty: 'Nessun timer attivo',
  timer_new: 'Nuovo timer',

  notif_title: 'FreshDrinkTimer',
  notif_body: 'La tua bevanda è pronta! Vai a prenderla prima che congeli!',
  notif_body_voice: 'Le tue bevande sono fredde',

  back: 'Indietro',
  language: 'Lingua',
};

export default it;
