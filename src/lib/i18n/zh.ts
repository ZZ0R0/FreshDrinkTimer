// FreshDrinkTimer — Chinese (Simplified) translations
import type { Translations } from './types.js';

const zh: Translations = {
  app_name: 'FreshDrinkTimer',
  loading: '加载中…',
  notif_warning: '通知已关闭。请保持应用打开。',

  home_tagline: '你的饮品，完美温度。',
  home_start: '开始吧！',
  home_footer: '选择你的饮品，设定温度，\n我们来搞定剩下的。',
  home_active_timers: '{count} 个活跃计时器',
  home_view_timers: '查看计时器',

  step_container_title: '你喝的是什么？',
  section_cans: '易拉罐',
  section_bottles: '瓶装',
  section_material: '材质',
  material_glass: '玻璃',
  material_plastic: '塑料',
  can_33: '易拉罐 330ml',
  can_50: '易拉罐 500ml',
  bottle_25: '瓶装 250ml',
  bottle_33: '瓶装 330ml',
  bottle_75: '瓶装 750ml',
  bottle_100: '瓶装 1L',
  bottle_125: '瓶装 1.25L',
  bottle_150: '瓶装 1.5L',

  step_mode_title: '你放在哪里？',
  mode_fridge: '冰箱冷藏',
  mode_freezer: '冰箱冷冻',
  mode_deep_freezer: '深度冷冻',
  mode_ice_bath: '冰水浴',
  warning_glass_freezer: '注意：玻璃瓶放入冷冻室有爆裂风险！',

  step_temp_title: '现在是什么温度？',
  temp_room: '室温',
  temp_outdoor: '室外',
  temp_already_cold: '已在冰箱中',
  temp_weather_label: '(天气)',
  temp_loading_weather: '加载中…',
  advanced: '高级',
  hide: '隐藏',
  validate_temp: '确认 {temp}°C',

  step_target_title: '你想要多冷？',
  target_fresh: '清凉',
  target_very_fresh: '冰凉',
  target_icy: '极冰',
  target_impossible: '此模式无法达到！',
  target_already_cold: '已经够冷了！',
  target_suggest_freezer: '试试冷冻室',
  target_suggest_deep: '试试深度冷冻',
  target_min_reached: '已达最低温度',
  calculating: '计算中…',

  step_result_title: '准备好了！',
  result_estimated_time: '预计冷却时间',
  start_timer: '开始计时',
  starting: '启动中…',

  timer_in_progress: '冷却中…',
  timer_finish_at: '预计完成：{time}',
  timer_stop: '停止',
  timer_snooze: '+2分钟',
  timer_done_title: '好了！',
  timer_done_sub: '你的饮品已达完美温度',
  timer_done_ack: '太好了，谢谢！',
  timer_name: '计时器 {n}',

  timer_list_title: '活跃计时器',
  timer_list_empty: '没有活跃的计时器',
  timer_new: '新计时器',

  notif_title: 'FreshDrinkTimer',
  notif_body: '你的饮品冷好了！快去拿，别让它结冰！',
  notif_body_voice: '你的饮品已经冰好了',

  back: '返回',
  language: '语言',
};

export default zh;
