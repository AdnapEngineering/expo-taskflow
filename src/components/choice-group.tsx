import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

interface ChoiceGroupProps<T extends string> {
  /** Read by screen readers, e.g. "Category". */
  label: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}

/** Pick exactly one option. Every single-choice control in the app uses this. */
export function ChoiceGroup<T extends string>({
  label,
  options,
  value,
  onChange,
}: ChoiceGroupProps<T>) {
  const theme = useTheme();

  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} style={styles.group}>
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            onPress={() => onChange(option.value)}
            accessibilityRole="radio"
            accessibilityLabel={option.label}
            aria-checked={selected}
            hitSlop={{ top: 6, bottom: 6 }}
            style={({ pressed }) => [
              styles.choice,
              { backgroundColor: selected ? theme.text : theme.surface },
              pressed && styles.pressed,
            ]}>
            <ThemedText type="label" themeColor={selected ? 'background' : 'text'}>
              {option.label}
            </ThemedText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  group: {
    flexDirection: 'row',
    flexShrink: 1,
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  choice: {
    paddingHorizontal: Spacing.three,
    paddingVertical: 6,
    borderRadius: Radius.pill,
  },
  pressed: {
    opacity: 0.7,
  },
});
