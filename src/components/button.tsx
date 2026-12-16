import { Pressable, StyleSheet, type PressableProps } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

interface ButtonProps extends Omit<PressableProps, 'children' | 'style'> {
  label: string;
  /** `primary` adds a task. `plain` is for everything else. */
  variant?: 'primary' | 'plain';
}

export function Button({ label, variant = 'plain', disabled, ...rest }: ButtonProps) {
  const theme = useTheme();
  const isPrimary = variant === 'primary' && !disabled;

  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      hitSlop={6}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: isPrimary ? theme.accent : theme.surfaceStrong },
        pressed && styles.pressed,
      ]}
      {...rest}>
      <ThemedText
        type="label"
        themeColor={isPrimary ? 'onAccent' : disabled ? 'textSecondary' : 'text'}>
        {label}
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    // Same height as a choice, so the two line up when they share a row.
    paddingHorizontal: Spacing.four,
    paddingVertical: 6,
    borderRadius: Radius.pill,
  },
  pressed: {
    opacity: 0.7,
  },
});
