// FreshDrinkTimer — German translations
import type { Translations } from './types.js';

const de: Translations = {
  app_name: 'FreshDrinkTimer',
  loading: 'Laden…',
  notif_warning: 'Benachrichtigungen sind deaktiviert. Lass die App offen.',

  home_tagline: 'Dein Getränk, perfekt temperiert.',
  home_start: 'Los geht\'s!',
  home_footer: 'Wähle dein Getränk, stelle die Temperatur ein,\nund wir erledigen den Rest.',
  home_active_timers: '{count} aktive(r) Timer',
  home_view_timers: 'Timer anzeigen',

  step_container_title: 'Was trinkst du?',
  section_cans: 'Dosen',
  section_bottles: 'Flaschen',
  section_material: 'Material',
  material_glass: 'Glas',
  material_plastic: 'Plastik',
  can_33: 'Dose 33 cl',
  can_50: 'Dose 50 cl',
  bottle_25: 'Flasche 25 cl',
  bottle_33: 'Flasche 33 cl',
  bottle_75: 'Flasche 75 cl',
  bottle_100: 'Flasche 1 L',
  bottle_125: 'Flasche 1,25 L',
  bottle_150: 'Flasche 1,5 L',

  step_mode_title: 'Wo stellst du es hin?',
  mode_fridge: 'Kühlschrank',
  mode_freezer: 'Gefrierfach',
  mode_deep_freezer: 'Tiefkühler',
  mode_ice_bath: 'Eisbad',
  warning_glass_freezer: 'Achtung: Glasflasche im Gefrierfach — Bruchgefahr!',

  step_temp_title: 'Welche Temperatur hat es gerade?',
  temp_room: 'Zimmer',
  temp_outdoor: 'Draußen',
  temp_already_cold: 'Schon im Kühlschrank',
  temp_weather_label: '(Wetter)',
  temp_loading_weather: 'Laden…',
  advanced: 'Erweitert',
  hide: 'Ausblenden',
  validate_temp: '{temp}°C bestätigen',

  step_target_title: 'Wie kalt willst du es?',
  target_fresh: 'Frisch',
  target_very_fresh: 'Sehr frisch',
  target_icy: 'Eiskalt',
  target_impossible: 'In diesem Modus nicht möglich!',
  target_already_cold: 'Schon kalt genug!',
  target_suggest_freezer: 'Probier das Gefrierfach',
  target_suggest_deep: 'Probier den Tiefkühler',
  target_min_reached: 'Minimale Temperatur erreicht',
  calculating: 'Berechne…',

  step_result_title: 'Alles bereit!',
  result_estimated_time: 'Geschätzte Kühlzeit',
  start_timer: 'Timer starten',
  starting: 'Startet…',

  timer_in_progress: 'Läuft…',
  timer_finish_at: 'Voraussichtliches Ende: {time}',
  timer_stop: 'STOPP',
  timer_snooze: '+2 Min',
  timer_done_title: 'Fertig!',
  timer_done_sub: 'Dein Getränk hat die perfekte Temperatur',
  timer_done_ack: 'Super, danke!',
  timer_name: 'Timer {n}',

  timer_list_title: 'Aktive Timer',
  timer_list_empty: 'Keine aktiven Timer',
  timer_new: 'Neuer Timer',

  notif_title: 'FreshDrinkTimer',
  notif_body: 'Dein Getränk ist fertig! Hol es, bevor es einfriert!',
  notif_body_voice: 'Deine Getränke sind kalt',

  back: 'Zurück',
  language: 'Sprache',
};

export default de;
