import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { Button } from '@/components/button';
import { ThemedText } from '@/components/themed-text';
import { Gutter, Spacing } from '@/constants/theme';

/** Waits for the last rows to fade out (see TodoItem), so the two never overlap. */
const entering = FadeIn.delay(220).duration(180);

interface EmptyStateProps {
  title: string;
  message: string;
  action?: { label: string; onPress: () => void };
  isError?: boolean;
}

export function EmptyState({ title, message, action, isError = false }: EmptyStateProps) {
  return (
    <Animated.View
      entering={entering}
      accessibilityRole={isError ? 'alert' : undefined}
      style={styles.container}>
      <ThemedText type="heading" themeColor={isError ? 'danger' : 'text'}>
        {title}
      </ThemedText>
      <ThemedText themeColor="textSecondary">{message}</ThemedText>
      {action && (
        <View style={styles.action}>
          <Button label={action.label} onPress={action.onPress} />
        </View>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: Gutter,
    paddingTop: Spacing.five,
    gap: Spacing.one,
  },
  action: {
    alignItems: 'flex-start',
    marginTop: Spacing.three,
  },
});
