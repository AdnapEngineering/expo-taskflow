import { useEffect, useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { Keyboard, StyleSheet, TextInput, View } from 'react-native';

import { Button } from '@/components/button';
import { ChoiceGroup } from '@/components/choice-group';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { CATEGORY_OPTIONS, PRIORITY_OPTIONS } from '@/constants/task-options';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { TodoCategory, TodoPriority, useTodos } from '@/hooks/use-todos';

interface TaskComposerProps {
  /** Shown below the field when it isn't in use. The task options take its place while typing. */
  children: ReactNode;
}

/** Adds a task. */
export function TaskComposer({ children }: TaskComposerProps) {
  const theme = useTheme();
  const { addTodo, loadFailed } = useTodos();
  const inputRef = useRef<ComponentRef<typeof TextInput>>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<TodoCategory>('Personal');
  const [priority, setPriority] = useState<TodoPriority>('medium');
  const [isFocused, setIsFocused] = useState(false);

  const hasTitle = title.trim().length > 0;
  const canAdd = hasTitle && !loadFailed;

  useEffect(() => {
    // Android can hide the keyboard without blurring the field.
    const subscription = Keyboard.addListener('keyboardDidHide', () => inputRef.current?.blur());
    return () => {
      subscription.remove();
      clearTimeout(closeTimer.current);
    };
  }, []);

  const handleFocus = () => {
    clearTimeout(closeTimer.current);
    setIsFocused(true);
  };

  // On web, pressing an option blurs the field first. Wait, so the options
  // don't disappear from under the press.
  const handleBlur = () => {
    closeTimer.current = setTimeout(() => setIsFocused(false), 200);
  };

  const choose = <T,>(setValue: (value: T) => void) => (value: T) => {
    setValue(value);
    inputRef.current?.focus();
  };

  const handleAdd = () => {
    if (!canAdd) return;
    addTodo(title, priority, category);
    setTitle('');
  };

  return (
    <View style={styles.composer}>
      <ThemedView
        type="surface"
        style={[styles.field, { borderColor: isFocused ? theme.textSecondary : theme.surface }]}>
        <TextInput
          ref={inputRef}
          value={title}
          onChangeText={setTitle}
          onSubmitEditing={handleAdd}
          onFocus={handleFocus}
          onBlur={handleBlur}
          // Keep the field open to add several in a row. Web only knows the older prop.
          submitBehavior="submit"
          blurOnSubmit={false}
          placeholder="Add a task"
          placeholderTextColor={theme.textSecondary}
          selectionColor={theme.accent}
          returnKeyType="done"
          accessibilityLabel="New task"
          style={[styles.input, { color: theme.text }]}
        />
        {hasTitle && (
          <Button
            label="Add"
            accessibilityLabel="Add task"
            variant="primary"
            disabled={!canAdd}
            onPress={handleAdd}
          />
        )}
      </ThemedView>

      {isFocused || hasTitle ? (
        <View style={styles.options}>
          <View style={styles.option}>
            <ThemedText type="small" themeColor="textSecondary" style={styles.optionLabel}>
              Category
            </ThemedText>
            <ChoiceGroup
              label="Category"
              options={CATEGORY_OPTIONS}
              value={category}
              onChange={choose(setCategory)}
            />
          </View>
          <View style={styles.option}>
            <ThemedText type="small" themeColor="textSecondary" style={styles.optionLabel}>
              Priority
            </ThemedText>
            <ChoiceGroup
              label="Priority"
              options={PRIORITY_OPTIONS}
              value={priority}
              onChange={choose(setPriority)}
            />
          </View>
        </View>
      ) : (
        children
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  composer: {
    gap: Spacing.four,
  },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 52,
    paddingRight: Spacing.two,
    borderRadius: Radius.control,
    borderWidth: 2,
  },
  input: {
    flex: 1,
    // Browsers give inputs a default min width that pushes the Add button out.
    minWidth: 0,
    alignSelf: 'stretch',
    paddingHorizontal: Spacing.four,
    fontSize: 17,
    // The whole field shows focus instead, so the ring includes the Add button.
    // React Native's types don't include the web-only "none".
    outlineStyle: 'none' as 'solid',
  },
  options: {
    gap: Spacing.three,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  optionLabel: {
    // Lines the two rows up, but can grow with larger text.
    minWidth: 60,
    flexShrink: 0,
  },
});
