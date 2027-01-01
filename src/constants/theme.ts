/**
 * アプリの色・余白。v1 はライトモードのみ（design.md 8.1）。
 */

import '@/global.css';

import { Platform } from 'react-native';

export const Colors = {
  /** 背景 */
  background: '#FFFFFF',
  /** カード・区切りの背景 */
  backgroundElement: '#F5F5F7',
  /** 文字 */
  text: '#1C1C1E',
  /** 補足の文字 */
  textSecondary: '#8E8E93',
  /** アクセント（ボタン・OK） */
  accent: '#FF8A3D',
  /** NG・削除（赤は使わず、やわらかく見せる） */
  muted: '#8E8E93',
} as const;

export type ThemeColor = keyof typeof Colors;

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;
