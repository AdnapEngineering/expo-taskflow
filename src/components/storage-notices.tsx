import { Platform, Pressable, StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useTodos } from '@/hooks/use-todos';

/** Stays visible above a task list while a change couldn't be saved. */
export function SaveErrorBanner() {
  const theme = useTheme();
  const { saveError, dismissSaveError } = useTodos();

  if (!saveError) return null;

  return (
    <ThemedView
      type="backgroundElement"
      accessibilityRole="alert"
      style={[styles.banner, { borderColor: theme.danger }]}>
      <ThemedText type="small" style={styles.bannerText}>
        {saveError}
      </ThemedText>
      <Pressable
        onPress={dismissSaveError}
        hitSlop={12}
        accessibilityRole="button"
        accessibilityLabel="Dismiss save error"
        style={({ pressed }) => pressed && styles.pressed}>
        <ThemedText type="smallBold" style={{ color: theme.accent }}>
          OK
        </ThemedText>
      </Pressable>
    </ThemedView>
  );
}

/** Takes the place of a task list that couldn't be read. */
export function LoadErrorCard() {
  const theme = useTheme();
  const { retryLoad } = useTodos();

  return (
    <ThemedView
      type="backgroundElement"
      accessibilityRole="alert"
      style={[styles.card, { borderColor: theme.danger }]}>
      <ThemedText type="smallBold" style={styles.cardTitle}>
        {"Couldn't load your tasks"}
      </ThemedText>
      <ThemedText type="small" themeColor="textSecondary" style={styles.cardText}>
        This is a problem reading them, not an empty list.
      </ThemedText>
      <Pressable
        onPress={retryLoad}
        accessibilityRole="button"
        style={({ pressed }) => [
          styles.retryButton,
          { backgroundColor: theme.accent },
          pressed && styles.pressed,
        ]}>
        <ThemedText type="smallBold" style={styles.retryText}>
          Try again
        </ThemedText>
      </Pressable>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    marginHorizontal: Spacing.three,
    // The web tab bar floats over the top of the screen.
    marginTop: Platform.OS === 'web' ? Spacing.six + Spacing.two : Spacing.two,
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.three,
    borderRadius: Spacing.three,
    borderWidth: 1,
  },
  bannerText: {
    flex: 1,
  },
  card: {
    padding: Spacing.four,
    borderRadius: Spacing.three,
    borderWidth: 1,
    alignItems: 'center',
    gap: Spacing.two,
    marginTop: Spacing.two,
  },
  cardTitle: {
    textAlign: 'center',
    fontSize: 16,
  },
  cardText: {
    textAlign: 'center',
  },
  retryButton: {
    marginTop: Spacing.one,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    borderRadius: Spacing.three,
  },
  retryText: {
    color: '#FFFFFF',
  },
  pressed: {
    opacity: 0.75,
  },
});
