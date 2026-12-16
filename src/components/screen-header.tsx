import { StyleSheet, View } from 'react-native';

import { TaskSegments } from '@/components/task-segments';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';

interface ScreenHeaderProps {
  headline: string;
  detail: string;
  done: number;
  total: number;
  waves?: number;
}

/** Opens each screen with its answer in words, then the same progress as segments. */
export function ScreenHeader({ headline, detail, done, total, waves }: ScreenHeaderProps) {
  return (
    <View style={styles.header}>
      <View>
        <ThemedText type="headline" accessibilityRole="header" aria-live="polite">
          {headline}
        </ThemedText>
        <ThemedText themeColor="textSecondary">{detail}</ThemedText>
      </View>
      {total > 0 && <TaskSegments done={done} total={total} waves={waves} label="All tasks" />}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: Spacing.four,
  },
});
