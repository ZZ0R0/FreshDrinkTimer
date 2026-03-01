// FreshDrinkTimer — Spanish translations
import type { Translations } from './types.js';

const es: Translations = {
  app_name: 'FreshDrinkTimer',
  loading: 'Cargando…',
  notif_warning: 'Las notificaciones están desactivadas. Mantén la app abierta.',

  home_tagline: 'Tu bebida, a la temperatura perfecta.',
  home_start: '¡Vamos!',
  home_footer: 'Elige tu bebida, ajusta la temperatura,\ny nosotros nos encargamos.',
  home_active_timers: '{count} temporizador(es) activo(s)',
  home_view_timers: 'Ver temporizadores',

  step_container_title: '¿Qué estás bebiendo?',
  section_cans: 'Latas',
  section_bottles: 'Botellas',
  section_material: 'Material',
  material_glass: 'Vidrio',
  material_plastic: 'Plástico',
  can_33: 'Lata 33 cl',
  can_50: 'Lata 50 cl',
  bottle_25: 'Botella 25 cl',
  bottle_33: 'Botella 33 cl',
  bottle_75: 'Botella 75 cl',
  bottle_100: 'Botella 1 L',
  bottle_125: 'Botella 1,25 L',
  bottle_150: 'Botella 1,5 L',

  step_mode_title: '¿Dónde la pones?',
  mode_fridge: 'Nevera',
  mode_freezer: 'Congelador',
  mode_deep_freezer: 'Congelador profundo',
  mode_ice_bath: 'Baño de hielo',
  warning_glass_freezer: '¡Atención: botella de vidrio en el congelador — riesgo de rotura!',

  step_temp_title: '¿A qué temperatura está ahora?',
  temp_room: 'Ambiente',
  temp_outdoor: 'Exterior',
  temp_already_cold: 'Ya en la nevera',
  temp_weather_label: '(clima)',
  temp_loading_weather: 'Cargando…',
  advanced: 'Avanzado',
  hide: 'Ocultar',
  validate_temp: 'Confirmar {temp}°C',

  step_target_title: '¿Cómo la quieres?',
  target_fresh: 'Fresca',
  target_very_fresh: 'Muy fresca',
  target_icy: 'Helada',
  target_impossible: '¡Imposible en este modo!',
  target_already_cold: '¡Ya está fría!',
  target_suggest_freezer: 'Prueba el congelador',
  target_suggest_deep: 'Prueba el congelador profundo',
  target_min_reached: 'Temperatura mínima alcanzada',
  calculating: 'Calculando…',

  step_result_title: '¡Listo!',
  result_estimated_time: 'Tiempo estimado de enfriamiento',
  start_timer: 'Iniciar temporizador',
  starting: 'Iniciando…',

  timer_in_progress: 'En curso…',
  timer_finish_at: 'Fin previsto: {time}',
  timer_stop: 'PARAR',
  timer_snooze: '+2 min',
  timer_done_title: '¡Está lista!',
  timer_done_sub: 'Tu bebida está a la temperatura perfecta',
  timer_done_ack: '¡Genial, gracias!',
  timer_name: 'Temporizador {n}',

  timer_list_title: 'Temporizadores activos',
  timer_list_empty: 'Sin temporizadores activos',
  timer_new: 'Nuevo temporizador',

  notif_title: 'FreshDrinkTimer',
  notif_body: '¡Tu bebida está lista! ¡Ve a buscarla antes de que se congele!',
  notif_body_voice: 'Tus bebidas están frías',

  back: 'Atrás',
  language: 'Idioma',
};

export default es;
