import * as Haptics from 'expo-haptics';
import React, { useRef } from 'react';
import {
  Platform,
  Pressable,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Swipeable, {
  SwipeDirection,
  type SwipeableMethods,
} from 'react-native-gesture-handler/ReanimatedSwipeable';
import Animated, {
  FadeIn,
  FadeInDown,
  FadeOutRight,
  LinearTransition,
  useAnimatedStyle,
  type SharedValue,
} from 'react-native-reanimated';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { Todo, TodoPriority } from '@/hooks/use-todos';
import { useTheme } from '@/hooks/use-theme';

const PRIORITY_COLORS: Record<TodoPriority, { bg: string; text: string; label: string }> = {
  high: { bg: '#FEE2E2', text: '#DC2626', label: 'High' },
  medium: { bg: '#FEF3C7', text: '#D97706', label: 'Med' },
  low: { bg: '#E0F2FE', text: '#0284C7', label: 'Low' },
};

/** Fades in an empty list's message once the last rows have faded out (300ms by default). */
export const EmptyStateEntering = FadeIn.delay(300).duration(200);

/** Android only: uses the given effect if this version has it, else one every version supports. */
function performAndroidHaptic(type: Haptics.AndroidHaptics, minApiLevel: number) {
  return Haptics.performAndroidHapticsAsync(
    Number(Platform.Version) >= minApiLevel ? type : Haptics.AndroidHaptics.Context_Click
  );
}

interface SwipeActionProps {
  progress: SharedValue<number>;
  label: string;
  onPress: () => void;
  style: StyleProp<ViewStyle>;
}

/**
 * Button revealed behind a swiped row. It stays invisible until the row moves:
 * Android fades a row's layers separately, so otherwise its color shows through
 * the card whenever a row animates in or out.
 *
 * It duplicates the card's checkbox or delete button, so it's hidden from
 * screen readers and keyboard focus.
 */
function SwipeAction({ progress, label, onPress, style }: SwipeActionProps) {
  const visibility = useAnimatedStyle(() => ({ opacity: progress.value > 0.001 ? 1 : 0 }));

  return (
    <Animated.View style={[styles.swipeActionWrapper, visibility]}>
      <Pressable aria-hidden tabIndex={-1} onPress={onPress} style={[styles.swipeAction, style]}>
        <ThemedText style={styles.swipeActionText}>{label}</ThemedText>
      </Pressable>
    </Animated.View>
  );
}

interface TodoItemProps {
  todo: Todo;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}

export function TodoItem({ todo, onToggle, onDelete }: TodoItemProps) {
  const theme = useTheme();
  const priorityStyle = PRIORITY_COLORS[todo.priority];
  const swipeableRef = useRef<SwipeableMethods>(null);
  const isSwiping = useRef(false);
  const swipeActionDone = useRef(false);

  // On web, releasing a swipe also fires a click on the card. Ignore presses
  // until that click has been dispatched, or it would undo the swipe's action.
  const handleSwipeStart = () => {
    isSwiping.current = true;
    swipeActionDone.current = false;
  };
  const handleSwipeRelease = () => {
    setTimeout(() => {
      isSwiping.current = false;
    }, 0);
  };

  const handleToggle = () => {
    const feedback =
      Platform.OS === 'android'
        ? performAndroidHaptic(
            todo.completed ? Haptics.AndroidHaptics.Toggle_Off : Haptics.AndroidHaptics.Toggle_On,
            34
          )
        : Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    void feedback.catch((error) => console.warn('Failed to provide toggle haptic feedback:', error));
    onToggle(todo.id);
  };

  const handleDelete = () => {
    const feedback =
      Platform.OS === 'android'
        ? performAndroidHaptic(Haptics.AndroidHaptics.Confirm, 30)
        : Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    void feedback.catch((error) => console.warn('Failed to provide delete haptic feedback:', error));
    onDelete(todo.id);
  };

  const handleTogglePress = () => {
    if (!isSwiping.current) handleToggle();
  };

  const handleDeletePress = () => {
    if (!isSwiping.current) handleDelete();
  };

  // Opening the row runs its action, and so does tapping the revealed button.
  // Allow one per swipe, or a tap while the row closes would undo it.
  const runSwipeAction = (action: () => void) => {
    if (swipeActionDone.current) return;
    swipeActionDone.current = true;
    action();
  };

  const renderLeftActions = (
    progress: SharedValue<number>,
    _translation: unknown,
    swipeableMethods: SwipeableMethods
  ) => (
    <SwipeAction
      progress={progress}
      label={todo.completed ? '↩ Undo' : '✓ Done'}
      onPress={() => {
        runSwipeAction(handleToggle);
        swipeableMethods.close();
      }}
      style={[styles.leftAction, { backgroundColor: todo.completed ? '#F59E0B' : '#10B981' }]}
    />
  );

  const renderRightActions = (
    progress: SharedValue<number>,
    _translation: unknown,
    swipeableMethods: SwipeableMethods
  ) => (
    <SwipeAction
      progress={progress}
      label="✕ Delete"
      onPress={() => {
        swipeableMethods.close();
        runSwipeAction(handleDelete);
      }}
      style={[styles.rightAction, { backgroundColor: '#EF4444' }]}
    />
  );

  const handleSwipeableOpen = (direction: SwipeDirection) => {
    if (direction === SwipeDirection.RIGHT) {
      runSwipeAction(handleToggle);
      swipeableRef.current?.close();
    } else if (direction === SwipeDirection.LEFT) {
      runSwipeAction(handleDelete);
    }
  };

  return (
    <Animated.View
      entering={FadeInDown}
      exiting={FadeOutRight}
      layout={LinearTransition}>
      <Swipeable
        ref={swipeableRef}
        friction={2}
        leftThreshold={48}
        rightThreshold={48}
        overshootLeft={false}
        overshootRight={false}
        renderLeftActions={renderLeftActions}
        renderRightActions={renderRightActions}
        onSwipeableOpenStartDrag={handleSwipeStart}
        onSwipeableCloseStartDrag={handleSwipeStart}
        onSwipeableWillOpen={handleSwipeRelease}
        onSwipeableWillClose={handleSwipeRelease}
        onSwipeableOpen={handleSwipeableOpen}
        containerStyle={styles.swipeContainer}>
        <ThemedView
          type="backgroundElement"
          style={[
            styles.card,
            { borderColor: theme.border },
          ]}>
          <Pressable
            onPress={handleTogglePress}
            hitSlop={12}
            accessibilityRole="checkbox"
            aria-checked={todo.completed}
            accessibilityLabel={`Mark "${todo.title}" as ${todo.completed ? 'incomplete' : 'complete'}, ${todo.category}, ${todo.priority} priority`}
            style={({ pressed }) => [styles.mainTouchArea, pressed && styles.pressed]}>
            <View
              style={[
                styles.checkbox,
                todo.completed
                  ? { backgroundColor: theme.accent, borderColor: theme.accent }
                  : { borderColor: theme.textSecondary, backgroundColor: theme.background },
              ]}>
              {todo.completed && <ThemedText style={styles.checkmark}>✓</ThemedText>}
            </View>

            <View style={[styles.contentColumn, todo.completed && styles.completedContent]}>
              <ThemedText
                style={[
                  styles.title,
                  todo.completed && {
                    textDecorationLine: 'line-through',
                    color: theme.textSecondary,
                  },
                ]}>
                {todo.title}
              </ThemedText>

              <View style={styles.metaRow}>
                <View style={[styles.categoryPill, { backgroundColor: theme.accentSoft }]}>
                  <ThemedText style={[styles.categoryText, { color: theme.accent }]}>
                    {todo.category}
                  </ThemedText>
                </View>

                <View style={[styles.priorityPill, { backgroundColor: priorityStyle.bg }]}>
                  <ThemedText style={[styles.priorityText, { color: priorityStyle.text }]}>
                    {priorityStyle.label}
                  </ThemedText>
                </View>
              </View>
            </View>
          </Pressable>

          <Pressable
            onPress={handleDeletePress}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel={`Delete "${todo.title}"`}
            style={({ pressed }) => [
              styles.deleteButton,
              { backgroundColor: theme.backgroundSelected },
              pressed && styles.pressed,
            ]}>
            <ThemedText style={[styles.deleteIcon, { color: theme.textSecondary }]}>✕</ThemedText>
          </Pressable>
        </ThemedView>
      </Swipeable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  swipeContainer: {
    borderRadius: Spacing.three,
    overflow: 'hidden',
  },
  swipeActionWrapper: {
    flexDirection: 'row',
  },
  swipeAction: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.four,
    borderRadius: Spacing.three,
  },
  leftAction: {
    marginRight: Spacing.two,
  },
  rightAction: {
    marginLeft: Spacing.two,
  },
  swipeActionText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: Spacing.three,
    paddingVertical: Spacing.three,
    paddingHorizontal: Spacing.three,
    borderWidth: 1,
    gap: Spacing.two,
  },
  mainTouchArea: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkmark: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
    lineHeight: 16,
  },
  contentColumn: {
    flex: 1,
    gap: Spacing.one,
  },
  completedContent: {
    opacity: 0.6,
  },
  title: {
    fontSize: 16,
    lineHeight: 22,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    marginTop: 2,
  },
  categoryPill: {
    paddingHorizontal: Spacing.two,
    paddingVertical: 2,
    borderRadius: Spacing.two,
  },
  categoryText: {
    fontSize: 11,
    lineHeight: 16,
    fontWeight: '700',
  },
  priorityPill: {
    paddingHorizontal: Spacing.two,
    paddingVertical: 2,
    borderRadius: Spacing.two,
  },
  priorityText: {
    fontSize: 11,
    lineHeight: 16,
    fontWeight: '700',
  },
  deleteButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteIcon: {
    fontSize: 12,
    fontWeight: '700',
    lineHeight: 14,
  },
  pressed: {
    opacity: 0.7,
  },
});
