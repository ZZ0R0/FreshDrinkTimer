// FreshDrinkTimer — Russian translations
import type { Translations } from './types.js';

const ru: Translations = {
  app_name: 'FreshDrinkTimer',
  loading: 'Загрузка…',
  notif_warning: 'Уведомления отключены. Держите приложение открытым.',

  home_tagline: 'Ваш напиток, идеальной температуры.',
  home_start: 'Поехали!',
  home_footer: 'Выберите напиток, укажите температуру,\nа мы позаботимся об остальном.',
  home_active_timers: '{count} активных таймера(ов)',
  home_view_timers: 'Посмотреть таймеры',

  step_container_title: 'Что вы пьёте?',
  section_cans: 'Банки',
  section_bottles: 'Бутылки',
  section_material: 'Материал',
  material_glass: 'Стекло',
  material_plastic: 'Пластик',
  can_33: 'Банка 330 мл',
  can_50: 'Банка 500 мл',
  bottle_25: 'Бутылка 250 мл',
  bottle_33: 'Бутылка 330 мл',
  bottle_75: 'Бутылка 750 мл',
  bottle_100: 'Бутылка 1 л',
  bottle_125: 'Бутылка 1,25 л',
  bottle_150: 'Бутылка 1,5 л',

  step_mode_title: 'Куда вы её ставите?',
  mode_fridge: 'Холодильник',
  mode_freezer: 'Морозилка',
  mode_deep_freezer: 'Глубокая заморозка',
  mode_ice_bath: 'Ледяная ванна',
  warning_glass_freezer: 'Внимание: стеклянная бутылка в морозилке — риск разрыва!',

  step_temp_title: 'Какая сейчас температура?',
  temp_room: 'Комнатная',
  temp_outdoor: 'На улице',
  temp_already_cold: 'Уже в холодильнике',
  temp_weather_label: '(погода)',
  temp_loading_weather: 'Загрузка…',
  advanced: 'Расширенные',
  hide: 'Скрыть',
  validate_temp: 'Подтвердить {temp}°C',

  step_target_title: 'Какую температуру хотите?',
  target_fresh: 'Прохладный',
  target_very_fresh: 'Холодный',
  target_icy: 'Ледяной',
  target_impossible: 'Невозможно в этом режиме!',
  target_already_cold: 'Уже достаточно холодный!',
  target_suggest_freezer: 'Попробуйте морозилку',
  target_suggest_deep: 'Попробуйте глубокую заморозку',
  target_min_reached: 'Минимальная температура достигнута',
  calculating: 'Расчёт…',

  step_result_title: 'Всё готово!',
  result_estimated_time: 'Расчётное время охлаждения',
  start_timer: 'Запустить таймер',
  starting: 'Запуск…',

  timer_in_progress: 'Идёт…',
  timer_finish_at: 'Окончание: {time}',
  timer_stop: 'СТОП',
  timer_snooze: '+2 мин',
  timer_done_title: 'Готово!',
  timer_done_sub: 'Ваш напиток идеальной температуры',
  timer_done_ack: 'Отлично, спасибо!',
  timer_name: 'Таймер {n}',

  timer_list_title: 'Активные таймеры',
  timer_list_empty: 'Нет активных таймеров',
  timer_new: 'Новый таймер',

  notif_title: 'FreshDrinkTimer',
  notif_body: 'Ваш напиток готов! Заберите, пока не замёрз!',
  notif_body_voice: 'Ваши напитки охлаждены',

  back: 'Назад',
  language: 'Язык',
};

export default ru;
