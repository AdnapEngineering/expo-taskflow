import { StyleSheet, Text, type TextProps } from 'react-native';

import { Fonts, ThemeColor } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export type ThemedTextProps = TextProps & {
  type?: 'body' | 'headline' | 'heading' | 'label' | 'small';
  themeColor?: ThemeColor;
};

export function ThemedText({ style, type = 'body', themeColor, ...rest }: ThemedTextProps) {
  const theme = useTheme();

  return <Text style={[{ color: theme[themeColor ?? 'text'] }, styles[type], style]} {...rest} />;
}

const styles = StyleSheet.create({
  headline: {
    fontFamily: Fonts.heading,
    fontSize: 40,
    lineHeight: 44,
    letterSpacing: -0.5,
  },
  heading: {
    fontFamily: Fonts.heading,
    fontSize: 20,
    lineHeight: 26,
  },
  label: {
    fontFamily: Fonts.label,
    fontSize: 15,
    lineHeight: 20,
  },
  body: {
    fontSize: 16,
    lineHeight: 22,
  },
  small: {
    fontSize: 14,
    lineHeight: 20,
  },
});
