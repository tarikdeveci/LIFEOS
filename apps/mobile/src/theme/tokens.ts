// Design tokens: acik ve koyu tema

export const radius = {
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  '2xl': 32,
  full: 9999,
}

/** Dokunulabilen her öğenin asgari kenarı (DESIGN: 44x44, #39). */
export const MIN_TOUCH = 44

/** Görseli küçük ikon düğmesini 44x44'e tamamlayan hitSlop; yükseklik verilmezse kare. */
export function hitSlopFor(width: number, height = width): { top: number; bottom: number; left: number; right: number } {
  const x = Math.max(0, Math.ceil((MIN_TOUCH - width) / 2))
  const y = Math.max(0, Math.ceil((MIN_TOUCH - height) / 2))
  return { top: y, bottom: y, left: x, right: x }
}

export const spacing = {
  1: 4,
  2: 8,
  3: 12,
  4: 16,
  5: 20,
  6: 24,
  8: 32,
  10: 40,
  12: 48,
}

export const fontSize = {
  xs: 11,
  sm: 13,
  base: 15,
  lg: 17,
  xl: 20,
  '2xl': 24,
  '3xl': 28,
  '4xl': 34,
  /** Tek büyük sayı (tanıtımdaki öncelik skoru); gövde metninde kullanılmaz. */
  display: 56,
  /** Yıl hikâyesinin dev sayısı (yalnız /year); sığmazsa küçülür. */
  story: 80,
}

export const fontWeight = {
  regular: '400' as const,
  medium: '500' as const,
  semibold: '600' as const,
  bold: '700' as const,
  extrabold: '800' as const,
}

// Alan renkleri (2026-12-02 karari, B yonu): cerceve notr, renk veride. Her
// sekmenin tek rengi var; o renk secili sekme ikonunda ve o alanin verisinde
// (sayi, cubuk, isaret, cip). Birincil dugme murekkep rengi (`ink`), alan rengi
// degil. Kirmizi sadece silme ve hata, sari sadece gecikme ve uyari; hicbir alan
// bu ikisini kullanmaz. Renk tek basina bilgi tasimaz.
//
// Tonlar OKLCH'de o parlaklikta ulasilabilen doygunlugun ~%92'si; eski tonlar
// soluk kaldigi icin ucuz duruyordu. Renkler temaya bagli: `useTheme()`.
// Her metin ve zemin cifti 4.5 uzerinde olculdu (zemin, kart ve tint uzerinde).
const DOMAIN_LIGHT = {
  tasks:     '#5B57F4',
  plan:      '#1B75A2',
  nutrition: '#1B7E3E',
  workout:   '#B54E18',
}
const DOMAIN_DARK: typeof DOMAIN_LIGHT = {
  tasks:     '#A0ABF4',
  plan:      '#5ABDF4',
  nutrition: '#47CF71',
  workout:   '#F5956B',
}

// Cip, rozet ve ikincil dugme zemini: DUZ renk. Eski yari saydam zemin
// (`${renk}18`) beyazla dogrusal karisip tozlu pastel uretiyordu; bunlar ayni
// tonun OKLCH'de acik (koyu temada koyu) ve doygun hali. Rengin metni bu zeminde
// 4.5 uzerinde.
const TINT_LIGHT = {
  tasks:     '#F1F3FE',
  plan:      '#E9F6FE',
  nutrition: '#E4FBE7',
  workout:   '#FEF0EB',
  danger:    '#FEEFF0',
  warning:   '#FEF1E2',
  neutral:   '#EDEDF0',
}
const TINT_DARK: typeof TINT_LIGHT = {
  tasks:     '#1B1E3E',
  plan:      '#042536',
  nutrition: '#062911',
  workout:   '#381607',
  danger:    '#391418',
  warning:   '#2F1D03',
  neutral:   '#26262C',
}

export type Domain = keyof typeof DOMAIN_LIGHT

/**
 * Logodaki blok renkleri (ikon, konfeti). Arayuz tonlarindan canli; bilincli karar:
 * bunlar metin tasimaz, kontrast kurali arayuz renkleri icin gecerli.
 */
export const logoBlocks = {
  plan:      '#1BBEF4',
  workout:   '#FD8B4B',
  nutrition: '#1CCF6D',
  tasks:     '#9BA5FD',
} as const

function semantic(d: typeof DOMAIN_LIGHT, tint: typeof TINT_LIGHT, n: { danger: string; warning: string; muted: string; soft: string; ink: string; onInk: string }) {
  return {
    domain: d,
    /** Duz acik zemin: cip, rozet, ikincil dugme, cubuk izi. Anahtar alan veya anlam adi. */
    tint,
    /** Birincil dugme dolgusu ve ustundeki yazi (B yonu: alan rengi degil). */
    ink:   n.ink,
    onInk: n.onInk,
    accent:  d.tasks,
    success: d.nutrition,
    info:    d.plan,
    warning: n.warning,
    danger:  n.danger,

    // Zaman blogu: her blok kendi alaninin renginde, mola notr
    task:    d.tasks,
    focus:   d.tasks,
    routine: d.plan,
    meal:    d.nutrition,
    workout: d.workout,
    break:   n.muted,

    // Gorev durumu: notr ve anlamsal; etiket her zaman yaninda
    backlog:    n.muted,
    planned:    n.soft,
    inProgress: d.tasks,
    blocked:    n.danger,
    done:       d.nutrition,
    deferred:   n.muted,
  }
}

// Cam yuzeyin rengi TEK yerde tanimli. Kenar cizgisi ile dolgu ayri ayri
// yazildiginda degerler birbirinden uzaklasip kartin cevresinde cerceve gibi
// bir kontur olusuyordu (olculen fark sag kenarda 14 birimdi). Ayni sabiti
// paylasarak bu bir daha mumkun olmuyor.
const GLASS_LIGHT = 'rgba(255,255,255,0.80)'
const GLASS_DARK  = 'rgba(255,255,255,0.05)'

// Android kart yuzeyi OPAK. Iki ayri sebep var:
//
// 1. expo-blur Android'de gercek bulanik uretmiyor. experimentalBlurMethod
//    varsayilani 'none' (expo-blur/BlurView.js) ve o modda ExpoBlurView
//    yalnizca duz yari saydam bir renk boyuyor (ExpoBlurView.kt satir 36 ->
//    TintStyle.toBlurEffect). Yani "cam" etkisi zaten yoktu, sadece kart
//    basina bir native view ve bir compositing katmani maliyeti vardi.
//
// 2. Yari saydam yuzey, ALTINDAKI her seyi iceri sizdiriyor. Olculen sonuc:
//    kartin icinde, kenardan sabit ~31dp iceride biten ve 255 uzerinden 5
//    birim koyu duran bir bant olusuyordu. Yuzey opak olunca alttan sizma
//    yapisal olarak imkansiz hale geliyor.
//
// Deger yuzey rengiyle ayni (bgSurface); metin kontrasti bu yuzeyde olculdu.
const GLASS_SOLID_LIGHT = '#FFFFFF'
const GLASS_SOLID_DARK  = '#1C1C21'

export const light = {
  // Backgrounds
  bg:         '#F3F3F5',
  bgSurface:  '#FFFFFF',
  bgElevated: '#FFFFFF',

  // Glass surfaces
  glass:        'rgba(255,255,255,0.65)',
  glassFill:    GLASS_LIGHT,
  glassBorder:  GLASS_LIGHT,
  glassSolid:   GLASS_SOLID_LIGHT,
  glassInner:   'rgba(255,255,255,0.30)',
  glassShimmer: 'rgba(255,255,255,0.50)',

  // Text
  textPrimary:   '#17171C',
  textSecondary: '#41414A',
  textMuted:     '#66666F',
  textSubtle:    '#8E8E97',
  /** Renkli dolgunun (birincil dugme, secili cip, rozet) ustundeki yazi ve ikon. */
  onFill:        '#FFFFFF',

  // Borders
  border:        '#E2E2E7',
  borderStrong:  'rgba(23,23,28,0.16)',
  // Kas haritasi: veri olmayan kas, kas olmayan bolge, figur cevresi
  bodyBase:      '#DCDCE2',
  bodyNeutral:   '#EDEDF0',
  bodyOutline:   '#C6C6CE',

  // Input
  inputBg:          'rgba(255,255,255,0.80)',
  inputBorder:      'rgba(23,23,28,0.12)',
  inputPlaceholder: '#8E8E97',
  inputText:        '#17171C',

  // Tab bar
  tabBg:     'rgba(255,255,255,0.75)',
  tabBorder: 'rgba(255,255,255,0.90)',
  tabInactive:'#66666F',

  // Shadow
  shadowColor: '#17171C',
  shadowSoft:  { shadowColor: '#17171C', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.10, shadowRadius: 24, elevation: 8 },
  shadowCard:  { shadowColor: '#17171C', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 12, elevation: 3 },

  // Zemin duz; gradyan anlam tasimiyordu
  gradientColors: ['#F3F3F5', '#F3F3F5'] as string[],

  /** Yilbasi kari (Snowfall): acik zeminde gorunur soluk mavi gri, koyuda beyaza yakin. Sus, metin tasimaz. */
  snow: '#9FB4CC',

  ...semantic(DOMAIN_LIGHT, TINT_LIGHT, { danger: '#D3224A', warning: '#966200', muted: '#66666F', soft: '#41414A', ink: '#17171C', onInk: '#FFFFFF' }),
}

export const dark: typeof light = {
  // Backgrounds
  bg:         '#111114',
  bgSurface:  '#1C1C21',
  bgElevated: '#24242A',

  // Glass surfaces
  glass:        'rgba(28,28,33,0.70)',
  glassFill:    GLASS_DARK,
  glassBorder:  GLASS_DARK,
  glassSolid:   GLASS_SOLID_DARK,
  glassInner:   'rgba(255,255,255,0.05)',
  glassShimmer: 'rgba(255,255,255,0.08)',

  // Text
  textPrimary:   '#F2F2F5',
  textSecondary: '#C8C8D0',
  textMuted:     '#9A9AA4',
  textSubtle:    '#6E6E78',
  onFill:        '#111114',

  // Borders
  border:        '#2B2B32',
  borderStrong:  'rgba(255,255,255,0.16)',
  bodyBase:      '#3A3A42',
  bodyNeutral:   '#26262C',
  bodyOutline:   '#4A4A53',

  // Input
  inputBg:          'rgba(255,255,255,0.06)',
  inputBorder:      'rgba(255,255,255,0.12)',
  inputPlaceholder: '#6E6E78',
  inputText:        '#F2F2F5',

  // Tab bar
  tabBg:     'rgba(17,17,20,0.85)',
  tabBorder: 'rgba(255,255,255,0.10)',
  tabInactive:'#9A9AA4',

  // Shadow
  shadowColor: '#000000',
  shadowSoft:  { shadowColor: '#000000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.40, shadowRadius: 24, elevation: 8 },
  shadowCard:  { shadowColor: '#000000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.30, shadowRadius: 12, elevation: 3 },

  gradientColors: ['#111114', '#111114'] as string[],

  snow: '#EEF1F7',

  ...semantic(DOMAIN_DARK, TINT_DARK, { danger: '#F58F96', warning: '#E3A84A', muted: '#9A9AA4', soft: '#C8C8D0', ink: '#F2F2F5', onInk: '#111114' }),
}

export type ColorScheme = typeof light
export type TintKey = keyof typeof TINT_LIGHT

/**
 * Bir rengin duz acik zemini. Alan, hata veya uyari rengiyse olculmus tint;
 * degilse (notr veya disaridan gelen renk) eski yari saydam karisim.
 */
export function tintOf(colors: ColorScheme, color: string): string {
  const c = color.toUpperCase()
  for (const k of Object.keys(colors.domain) as Domain[]) if (colors.domain[k].toUpperCase() === c) return colors.tint[k]
  if (colors.danger.toUpperCase() === c) return colors.tint.danger
  if (colors.warning.toUpperCase() === c) return colors.tint.warning
  if (colors.textMuted.toUpperCase() === c || colors.textSecondary.toUpperCase() === c) return colors.tint.neutral
  return `${color}18`
}

/**
 * Yıl hikâyesinin (/year) gece paleti: açık ve koyu temada aynı. Bileşenlerde literal hex yok,
 * renkler buradan gelir (DESIGN.md "Yıl hikâyesi").
 */
export const yearNight = {
  sky: '#0F1B2E',
  moon: '#F3E3B0',
  far: '#18294A',
  mid: '#1F3558',
  house: '#2A4268',
  houseTop: '#3B5C8F',
  roof: '#E8EDF4',
  snowBank: '#E8EDF4',
  windowLit: '#F6C85A',
  text: '#F4F1E8',
  textMuted: '#C9D3E3',
  surface: '#162740',
  border: '#2B4166',
  field: '#1E3352',
  placeholder: '#8FA0BA',
  snow: '#FFFFFF',
  onLight: '#0F1B2E',
}

/** Yıl hikâyesinin renk şeması: koyu temanın üstüne gece paleti. Formlar ve düğmeler bununla çizilir. */
export const yearNightColors: ColorScheme = {
  ...dark,
  bg: yearNight.sky,
  bgSurface: yearNight.surface,
  bgElevated: yearNight.field,
  glass: yearNight.surface,
  glassFill: yearNight.surface,
  glassBorder: yearNight.surface,
  glassSolid: yearNight.surface,
  glassInner: yearNight.field,
  glassShimmer: yearNight.border,
  textPrimary: yearNight.text,
  textSecondary: yearNight.textMuted,
  textMuted: yearNight.textMuted,
  textSubtle: yearNight.placeholder,
  onFill: yearNight.onLight,
  border: yearNight.border,
  borderStrong: yearNight.border,
  inputBg: yearNight.field,
  inputBorder: yearNight.border,
  inputPlaceholder: yearNight.placeholder,
  inputText: yearNight.text,
  shadowCard: { ...dark.shadowCard, shadowOpacity: 0, elevation: 0 },
  gradientColors: [yearNight.sky, yearNight.sky],
  snow: yearNight.snow,
  ink: yearNight.text,
  onInk: yearNight.onLight,
}
