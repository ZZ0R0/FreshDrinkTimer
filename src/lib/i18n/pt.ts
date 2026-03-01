// FreshDrinkTimer — Portuguese translations
import type { Translations } from './types.js';

const pt: Translations = {
  app_name: 'FreshDrinkTimer',
  loading: 'Carregando…',
  notif_warning: 'As notificações estão desativadas. Mantenha o app aberto.',

  home_tagline: 'A tua bebida, na temperatura perfeita.',
  home_start: 'Vamos lá!',
  home_footer: 'Escolhe a tua bebida, define a temperatura,\ne nós tratamos do resto.',
  home_active_timers: '{count} temporizador(es) ativo(s)',
  home_view_timers: 'Ver temporizadores',

  step_container_title: 'O que estás a beber?',
  section_cans: 'Latas',
  section_bottles: 'Garrafas',
  section_material: 'Material',
  material_glass: 'Vidro',
  material_plastic: 'Plástico',
  can_33: 'Lata 33 cl',
  can_50: 'Lata 50 cl',
  bottle_25: 'Garrafa 25 cl',
  bottle_33: 'Garrafa 33 cl',
  bottle_75: 'Garrafa 75 cl',
  bottle_100: 'Garrafa 1 L',
  bottle_125: 'Garrafa 1,25 L',
  bottle_150: 'Garrafa 1,5 L',

  step_mode_title: 'Onde a colocas?',
  mode_fridge: 'Frigorífico',
  mode_freezer: 'Congelador',
  mode_deep_freezer: 'Arca congeladora',
  mode_ice_bath: 'Banho de gelo',
  warning_glass_freezer: 'Atenção: garrafa de vidro no congelador — risco de quebra!',

  step_temp_title: 'A que temperatura está agora?',
  temp_room: 'Ambiente',
  temp_outdoor: 'Exterior',
  temp_already_cold: 'Já no frigorífico',
  temp_weather_label: '(meteorologia)',
  temp_loading_weather: 'Carregando…',
  advanced: 'Avançado',
  hide: 'Ocultar',
  validate_temp: 'Confirmar {temp}°C',

  step_target_title: 'Como a queres?',
  target_fresh: 'Fresca',
  target_very_fresh: 'Muito fresca',
  target_icy: 'Gelada',
  target_impossible: 'Impossível neste modo!',
  target_already_cold: 'Já está fria!',
  target_suggest_freezer: 'Tenta o congelador',
  target_suggest_deep: 'Tenta a arca congeladora',
  target_min_reached: 'Temperatura mínima atingida',
  calculating: 'Calculando…',

  step_result_title: 'Tudo pronto!',
  result_estimated_time: 'Tempo estimado de arrefecimento',
  start_timer: 'Iniciar temporizador',
  starting: 'Iniciando…',

  timer_in_progress: 'Em curso…',
  timer_finish_at: 'Fim previsto: {time}',
  timer_stop: 'PARAR',
  timer_snooze: '+2 min',
  timer_done_title: 'Está pronto!',
  timer_done_sub: 'A tua bebida está na temperatura perfeita',
  timer_done_ack: 'Ótimo, obrigado!',
  timer_name: 'Temporizador {n}',

  timer_list_title: 'Temporizadores ativos',
  timer_list_empty: 'Nenhum temporizador ativo',
  timer_new: 'Novo temporizador',

  notif_title: 'FreshDrinkTimer',
  notif_body: 'A tua bebida está pronta! Vai buscá-la antes que congele!',
  notif_body_voice: 'As tuas bebidas estão frias',

  back: 'Voltar',
  language: 'Idioma',
};

export default pt;
