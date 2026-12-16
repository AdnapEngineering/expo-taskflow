import '@/global.css';

import { Platform } from 'react-native';
import type { Edge } from 'react-native-safe-area-context';

/**
 * Orange means two things only: a task is done, or this adds one. Selection,
 * priority and structure use the ink and surface colors, so the orange stays
 * easy to find. It's a fill, with `onAccent` on top: orange text is too faint
 * to read on white.
 */
export const Colors = {
  light: {
    text: '#241A30',
    textSecondary: '#675C75',
    background: '#FFFFFF',
    surface: '#F4F1F7',
    surfaceStrong: '#E4DEEB',
    accent: '#F46430',
    onAccent: '#241A30',
    danger: '#BF2440',
    onDanger: '#FFFFFF',
  },
  dark: {
    text: '#F5F1F9',
    textSecondary: '#B3A7C2',
    background: '#19131F',
    surface: '#261D2F',
    surfaceStrong: '#3A2E47',
    accent: '#FF7847',
    onAccent: '#241A30',
    danger: '#FF8291',
    onDanger: '#2A0B12',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

/** Gabarito carries headings and buttons. Body text uses each platform's own font. */
export const Fonts = {
  heading: 'Gabarito_700Bold',
  label: 'Gabarito_600SemiBold',
} as const;

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 12,
  four: 16,
  five: 24,
  six: 32,
} as const;

export const Radius = {
  control: 14,
  pill: 999,
} as const;

/** Left and right margin shared by everything on a screen. */
export const Gutter = 20;
export const MaxContentWidth = 640;
/** Height of the bar that floats over the top of the page on web. */
export const WebTabBarHeight = 64;

export const ScreenPadding = {
  top: Platform.OS === 'web' ? WebTabBarHeight + Spacing.five : Spacing.four,
  bottom: (Platform.select({ ios: 50 }) ?? 0) + Spacing.six,
} as const;

/**
 * Safe area edges for tab screens. On Android, NativeTabs already insets each
 * screen's bottom edge. Adding it again can count the keyboard's height twice
 * and squeeze the screen to a sliver while typing.
 */
export const TabScreenEdges: Edge[] =
  Platform.OS === 'android' ? ['top', 'left', 'right'] : ['top', 'left', 'right', 'bottom'];
