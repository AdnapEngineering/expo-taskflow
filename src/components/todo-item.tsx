import * as Haptics from 'expo-haptics';
import React, { useRef } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import Swipeable, {
  SwipeDirection,
  type SwipeableMethods,
} from 'react-native-gesture-handler/ReanimatedSwipeable';
import Animated, {
  FadeIn,
  FadeOut,
  LinearTransition,
  useAnimatedStyle,
  type SharedValue,
} from 'react-native-reanimated';

import { Icon } from '@/components/icon';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Gutter, Spacing, type ThemeColor } from '@/constants/theme';
import { Todo } from '@/hooks/use-todos';
import { useTheme } from '@/hooks/use-theme';

/** Android only: uses the given effect if this version has it, else one every version supports. */
function performAndroidHaptic(type: Haptics.AndroidHaptics, minApiLevel: number) {
  return Haptics.performAndroidHapticsAsync(
    Number(Platform.Version) >= minApiLevel ? type : Haptics.AndroidHaptics.Context_Click
  );
}

interface SwipeActionProps {
  progress: SharedValue<number>;
  label: string;
  color: ThemeColor;
  labelColor: ThemeColor;
  onPress: () => void;
}

/**
 * Button revealed behind a swiped row. It stays invisible until the row moves:
 * Android fades a row's layers separately, so otherwise its color shows through
 * the card whenever a row animates in or out.
 *
 * It duplicates the card's checkbox or delete button, so it's hidden from
 * screen readers and keyboard focus.
 */
function SwipeAction({ progress, label, color, labelColor, onPress }: SwipeActionProps) {
  const theme = useTheme();
  const visibility = useAnimatedStyle(() => ({ opacity: progress.value > 0.001 ? 1 : 0 }));

  return (
    <Animated.View style={[styles.swipeActionWrapper, visibility]}>
      <Pressable
        aria-hidden
        tabIndex={-1}
        onPress={onPress}
        style={[styles.swipeAction, { backgroundColor: theme[color] }]}>
        <ThemedText type="label" themeColor={labelColor}>
          {label}
        </ThemedText>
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
      label={todo.completed ? 'Undo' : 'Done'}
      color={todo.completed ? 'surfaceStrong' : 'accent'}
      labelColor={todo.completed ? 'text' : 'onAccent'}
      onPress={() => {
        runSwipeAction(handleToggle);
        swipeableMethods.close();
      }}
    />
  );

  const renderRightActions = (
    progress: SharedValue<number>,
    _translation: unknown,
    swipeableMethods: SwipeableMethods
  ) => (
    <SwipeAction
      progress={progress}
      label="Delete"
      color="danger"
      labelColor="onDanger"
      onPress={() => {
        swipeableMethods.close();
        runSwipeAction(handleDelete);
      }}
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

  const isHigh = todo.priority === 'high' && !todo.completed;

  return (
    <Animated.View
      entering={FadeIn.duration(180)}
      exiting={FadeOut.duration(200)}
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
        onSwipeableOpen={handleSwipeableOpen}>
        <ThemedView style={styles.row}>
          <Pressable
            onPress={handleTogglePress}
            accessibilityRole="checkbox"
            aria-checked={todo.completed}
            accessibilityLabel={`Mark "${todo.title}" as ${todo.completed ? 'not done' : 'done'}, ${todo.category}, ${todo.priority} priority`}
            style={({ pressed }) => [styles.main, pressed && styles.pressed]}>
            <View
              style={[
                styles.checkbox,
                todo.completed
                  ? { backgroundColor: theme.accent, borderColor: theme.accent }
                  : { borderColor: isHigh ? theme.text : theme.textSecondary },
                isHigh && styles.checkboxHigh,
              ]}>
              {todo.completed && <Icon name="check" color={theme.onAccent} />}
            </View>

            <View style={styles.content}>
              <ThemedText
                themeColor={todo.completed ? 'textSecondary' : 'text'}
                style={[styles.title, todo.completed && styles.titleDone]}>
                {todo.title}
              </ThemedText>
              <View style={styles.meta}>
                <ThemedText type="small" themeColor="textSecondary">
                  {todo.category}
                </ThemedText>
                {/* Medium is the default, so only mention a priority that stands out. */}
                {todo.priority !== 'medium' && (
                  <ThemedText
                    type="small"
                    themeColor={isHigh ? 'text' : 'textSecondary'}
                    style={isHigh && styles.metaHigh}>
                    {todo.priority === 'high' ? 'High priority' : 'Low priority'}
                  </ThemedText>
                )}
              </View>
            </View>
          </Pressable>

          <Pressable
            onPress={handleDeletePress}
            accessibilityRole="button"
            accessibilityLabel={`Delete "${todo.title}"`}
            style={({ pressed }) => [styles.deleteButton, pressed && styles.pressed]}>
            <Icon name="close" color={theme.textSecondary} />
          </Pressable>
        </ThemedView>
      </Swipeable>
    </Animated.View>
  );
}

/** Line between two tasks, starting where their titles do. */
export function TodoDivider() {
  return <ThemedView type="surfaceStrong" style={styles.divider} />;
}

const CHECKBOX_SIZE = 28;

const styles = StyleSheet.create({
  swipeActionWrapper: {
    flexDirection: 'row',
  },
  swipeAction: {
    justifyContent: 'center',
    alignItems: 'center',
    width: 96,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  main: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.four,
    paddingLeft: Gutter,
    paddingVertical: Spacing.three,
  },
  checkbox: {
    width: CHECKBOX_SIZE,
    height: CHECKBOX_SIZE,
    borderRadius: CHECKBOX_SIZE / 2,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxHigh: {
    borderWidth: 4,
  },
  content: {
    flex: 1,
  },
  title: {
    fontSize: 17,
    lineHeight: 24,
  },
  titleDone: {
    textDecorationLine: 'line-through',
  },
  meta: {
    flexDirection: 'row',
    gap: Spacing.three,
  },
  metaHigh: {
    fontWeight: '700',
  },
  deleteButton: {
    width: 16 + Gutter * 2,
    alignSelf: 'stretch',
    alignItems: 'center',
    justifyContent: 'center',
  },
  divider: {
    height: 1,
    marginLeft: Gutter + CHECKBOX_SIZE + Spacing.four,
    // Runs to the edge of a phone, but stops with the column on a wider web page.
    marginRight: Platform.OS === 'web' ? Gutter : 0,
  },
  pressed: {
    opacity: 0.6,
  },
});
