// FreshDrinkTimer — French translations
import type { Translations } from './types.js';

const fr: Translations = {
  app_name: 'FreshDrinkTimer',
  loading: 'Chargement…',
  notif_warning: 'Les notifications sont désactivées. Garde l\'app ouverte.',

  home_tagline: 'Ta boisson, à la bonne température.',
  home_start: 'C\'est parti !',
  home_footer: 'Choisis ta boisson, règle la température,\net on s\'occupe du reste.',
  home_active_timers: '{count} minuteur(s) actif(s)',
  home_view_timers: 'Voir les minuteurs',

  step_container_title: 'C\'est quoi ta boisson ?',
  section_cans: 'Canettes',
  section_bottles: 'Bouteilles',
  section_material: 'Matériau',
  material_glass: 'Verre',
  material_plastic: 'Plastique',
  can_33: 'Canette 33 cl',
  can_50: 'Canette 50 cl',
  bottle_25: 'Bouteille 25 cl',
  bottle_33: 'Bouteille 33 cl',
  bottle_75: 'Bouteille 75 cl',
  bottle_100: 'Bouteille 1 L',
  bottle_125: 'Bouteille 1,25 L',
  bottle_150: 'Bouteille 1,5 L',

  step_mode_title: 'Où tu la mets ?',
  mode_fridge: 'Frigo',
  mode_freezer: 'Freezer',
  mode_deep_freezer: 'Congélateur',
  mode_ice_bath: 'Bain de glace',
  warning_glass_freezer: 'Attention : bouteille en verre au congélateur — risque de casse !',

  step_temp_title: 'Elle est à quelle température ?',
  temp_room: 'Pièce',
  temp_outdoor: 'Dehors',
  temp_already_cold: 'Déjà au frigo',
  temp_weather_label: '(météo)',
  temp_loading_weather: 'Chargement…',
  advanced: 'Avancé',
  hide: 'Masquer',
  validate_temp: 'Valider {temp}°C',

  step_target_title: 'Tu la veux comment ?',
  target_fresh: 'Fraîche',
  target_very_fresh: 'Très fraîche',
  target_icy: 'Glacée',
  target_impossible: 'Impossible dans ce mode !',
  target_already_cold: 'Déjà assez froide !',
  target_suggest_freezer: 'Essaye le freezer',
  target_suggest_deep: 'Essaye le congélateur',
  target_min_reached: 'Température minimale atteinte',
  calculating: 'Calcul…',

  step_result_title: 'C\'est parti !',
  result_estimated_time: 'Temps estimé de refroidissement',
  start_timer: 'Démarrer le minuteur',
  starting: 'Démarrage…',

  timer_in_progress: 'En cours…',
  timer_finish_at: 'Fin prévue : {time}',
  timer_stop: 'STOP',
  timer_snooze: '+2 min',
  timer_done_title: 'C\'est prêt !',
  timer_done_sub: 'Ta boisson est à la bonne température',
  timer_done_ack: 'Super, merci !',
  timer_name: 'Minuteur {n}',

  timer_list_title: 'Minuteurs actifs',
  timer_list_empty: 'Aucun minuteur actif',
  timer_new: 'Nouveau minuteur',

  notif_title: 'FreshDrinkTimer',
  notif_body: 'Ta boisson est prête ! Va la chercher avant qu\'elle gèle !',
  notif_body_voice: 'Tes boissons sont fraîches',

  back: 'Retour',
  language: 'Langue',
};

export default fr;
