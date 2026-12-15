/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://unistyl.es/), etc.
 */

import '@/global.css';

import { Platform } from 'react-native';
import type { Edge } from 'react-native-safe-area-context';

export const Colors = {
  light: {
    text: '#18181B',
    background: '#FFFFFF',
    backgroundElement: '#F4F4F6',
    backgroundSelected: '#E6E6EB',
    textSecondary: '#63636E',
    accent: '#F46430',
    accentSoft: '#FFF0EA',
    border: '#E4E4E9',
    success: '#16A34A',
    danger: '#DC2626',
  },
  dark: {
    text: '#FAFAFA',
    background: '#0F1012',
    backgroundElement: '#1C1E22',
    backgroundSelected: '#2A2D34',
    textSecondary: '#A1A1AA',
    accent: '#FF7847',
    accentSoft: '#351D15',
    border: '#2C2F36',
    success: '#22C55E',
    danger: '#F87171',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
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

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;

/**
 * Safe area edges for tab screens. On Android, NativeTabs already insets each
 * screen's bottom edge. Adding it again can count the keyboard's height twice
 * and squeeze the screen to a sliver while typing.
 */
export const TabScreenEdges: Edge[] =
  Platform.OS === 'android' ? ['top', 'left', 'right'] : ['top', 'left', 'right', 'bottom'];
