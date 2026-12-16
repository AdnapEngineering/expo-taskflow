import { Platform, StyleSheet } from 'react-native';

import { Button } from '@/components/button';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Gutter, Radius, Spacing, WebTabBarHeight } from '@/constants/theme';
import { useTodos } from '@/hooks/use-todos';

/** Stays visible above a task list while a change couldn't be saved. */
export function SaveErrorBanner() {
  const { saveError, dismissSaveError } = useTodos();

  if (!saveError) return null;

  return (
    <ThemedView type="surface" accessibilityRole="alert" style={styles.banner}>
      <ThemedText type="small" themeColor="danger" style={styles.text}>
        {saveError}
      </ThemedText>
      <Button label="OK" accessibilityLabel="Dismiss save error" onPress={dismissSaveError} />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    marginHorizontal: Gutter,
    marginTop: Platform.OS === 'web' ? WebTabBarHeight + Spacing.two : Spacing.two,
    paddingVertical: Spacing.three,
    paddingHorizontal: Spacing.four,
    borderRadius: Radius.control,
  },
  text: {
    flex: 1,
  },
});
