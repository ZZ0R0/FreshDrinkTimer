// FreshDrinkTimer — Polish translations
import type { Translations } from './types.js';

const pl: Translations = {
  app_name: 'FreshDrinkTimer',
  loading: 'Ładowanie…',
  notif_warning: 'Powiadomienia są wyłączone. Nie zamykaj aplikacji.',

  home_tagline: 'Twój napój, w idealnej temperaturze.',
  home_start: 'Zaczynajmy!',
  home_footer: 'Wybierz napój, ustaw temperaturę,\na resztą zajmiemy się my.',
  home_active_timers: '{count} aktywny(ch) minutnik(ów)',
  home_view_timers: 'Zobacz minutniki',

  step_container_title: 'Co pijesz?',
  section_cans: 'Puszki',
  section_bottles: 'Butelki',
  section_material: 'Materiał',
  material_glass: 'Szkło',
  material_plastic: 'Plastik',
  can_33: 'Puszka 330 ml',
  can_50: 'Puszka 500 ml',
  bottle_25: 'Butelka 250 ml',
  bottle_33: 'Butelka 330 ml',
  bottle_75: 'Butelka 750 ml',
  bottle_100: 'Butelka 1 L',
  bottle_125: 'Butelka 1,25 L',
  bottle_150: 'Butelka 1,5 L',

  step_mode_title: 'Gdzie ją wstawiasz?',
  mode_fridge: 'Lodówka',
  mode_freezer: 'Zamrażarka',
  mode_deep_freezer: 'Głęboki zamrażalnik',
  mode_ice_bath: 'Kąpiel lodowa',
  warning_glass_freezer: 'Uwaga: szklana butelka w zamrażarce — ryzyko pęknięcia!',

  step_temp_title: 'Jaka jest teraz temperatura?',
  temp_room: 'Pokojowa',
  temp_outdoor: 'Na zewnątrz',
  temp_already_cold: 'Już w lodówce',
  temp_weather_label: '(pogoda)',
  temp_loading_weather: 'Ładowanie…',
  advanced: 'Zaawansowane',
  hide: 'Ukryj',
  validate_temp: 'Potwierdź {temp}°C',

  step_target_title: 'Jak zimno chcesz?',
  target_fresh: 'Chłodny',
  target_very_fresh: 'Bardzo chłodny',
  target_icy: 'Lodowaty',
  target_impossible: 'Niemożliwe w tym trybie!',
  target_already_cold: 'Już wystarczająco zimny!',
  target_suggest_freezer: 'Spróbuj zamrażarki',
  target_suggest_deep: 'Spróbuj głębokiego zamrażalnika',
  target_min_reached: 'Osiągnięto minimalną temperaturę',
  calculating: 'Obliczanie…',

  step_result_title: 'Gotowe!',
  result_estimated_time: 'Szacowany czas chłodzenia',
  start_timer: 'Uruchom minutnik',
  starting: 'Uruchamianie…',

  timer_in_progress: 'W toku…',
  timer_finish_at: 'Przewidywany koniec: {time}',
  timer_stop: 'STOP',
  timer_snooze: '+2 min',
  timer_done_title: 'Gotowe!',
  timer_done_sub: 'Twój napój ma idealną temperaturę',
  timer_done_ack: 'Super, dzięki!',
  timer_name: 'Minutnik {n}',

  timer_list_title: 'Aktywne minutniki',
  timer_list_empty: 'Brak aktywnych minutników',
  timer_new: 'Nowy minutnik',

  notif_title: 'FreshDrinkTimer',
  notif_body: 'Twój napój jest gotowy! Zabierz go, zanim zamarznie!',
  notif_body_voice: 'Twoje napoje są schłodzone',

  back: 'Wstecz',
  language: 'Język',
};

export default pl;
