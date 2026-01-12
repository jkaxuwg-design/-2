
import { Tag, TagCategory } from './types';

export const TRANSLATIONS = {
  cn: {
    unleash: "[ 释放 ]",
    loading: "注入能量...",
    sanity: "精神余量",
    san_label: "SANITY",
    nav_home: "核心",
    nav_field: "共鸣",
    placeholder: "[ 在此输入不满 ]",
    btn_wait: "喷他",
    btn_ready: "喷他",
    btn_charging: "蓄力中...",
    btn_firing: "发射中...",
    btn_combo: "连击",
    tap_to_continue: "// 点击屏幕重启系统",
    shield_on: "精神防御已开启",
    hibernate_title: "系统崩溃",
    hibernate_desc: "精神余量归零。正在进入深度休眠以修复受损神经...\n请抚摸屏幕以加速神经重组。",
    reboot_btn: "重新启动",
    resonance_title: "共鸣频率",
    hit_me: "点击宣泄",
    target_day: "今日痛点",
    back: "返回",
    combo_hint: "连续点击",
  },
  en: {
    unleash: "[ UNLEASH ]",
    loading: "INJECTING...",
    sanity: "SANITY",
    san_label: "SANITY",
    nav_home: "CORE",
    nav_field: "FIELD",
    placeholder: "[ TYPE YOUR PAIN ]",
    btn_wait: "SPRAY IT",
    btn_ready: "SPRAY IT",
    btn_charging: "CHARGING...",
    btn_firing: "FIRING...",
    btn_combo: "COMBO",
    tap_to_continue: "// CLICK TO REBOOT",
    shield_on: "SHIELD ACTIVE",
    hibernate_title: "SYSTEM COLLAPSED",
    hibernate_desc: "Sanity at zero. Entering hibernation for neural repair...\nPet the screen to accelerate reconstruction.",
    reboot_btn: "REBOOT",
    resonance_title: "RESONANCE FREQ",
    hit_me: "VENT",
    target_day: "TODAY'S PAIN",
    back: "BACK",
    combo_hint: "TAP REPEATEDLY",
  }
};

export const TAGS: Tag[] = [
  { id: 'b1', label: { cn: '#画饼', en: '#PIE' }, category: TagCategory.BOSS, damage: 2 },
  { id: 'b2', label: { cn: '#无能狂怒', en: '#RAGE' }, category: TagCategory.BOSS, damage: 4 },
  { id: 'c1', label: { cn: '#甩锅', en: '#BLAME' }, category: TagCategory.COLLEAGUE, damage: 3 },
  { id: 's1', label: { cn: '#调休', en: '#NO_REST' }, category: TagCategory.SYSTEM, damage: 5 },
  { id: 'm1', label: { cn: '#牛马', en: '#ANIMAL' }, category: TagCategory.SELF, damage: 5 },
  { id: 'm2', label: { cn: '#工资微薄', en: '#BROKE' }, category: TagCategory.SELF, damage: 8 },
];

export const UNLEASH_DELAY_MS = 1500; 

export const FALLBACK_ROASTS = [
  "建议直接把公司地基刨了，大家都别干了。",
  "工资发得像验证码，不如去抢银行。",
  "你老板的脑子是用来凑身高的吗？",
  "这种班上一天，少活十年。"
];
