import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, KeyboardAvoidingView, Platform, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/button';
import { ChoiceGroup } from '@/components/choice-group';
import { EmptyState } from '@/components/empty-state';
import { SaveErrorBanner } from '@/components/save-error-banner';
import { ScreenHeader } from '@/components/screen-header';
import { TaskComposer } from '@/components/task-composer';
import { ThemedView } from '@/components/themed-view';
import { TodoDivider, TodoItem } from '@/components/todo-item';
import { CATEGORY_OPTIONS } from '@/constants/task-options';
import { Gutter, MaxContentWidth, ScreenPadding, Spacing, TabScreenEdges } from '@/constants/theme';
import { useFinishedCount } from '@/hooks/use-finished-count';
import { TodoCategory, useTodos } from '@/hooks/use-todos';

type StatusFilter = 'todo' | 'done' | 'all';
type CategoryFilter = 'any' | TodoCategory;

const STATUS_OPTIONS: readonly { value: StatusFilter; label: string }[] = [
  { value: 'todo', label: 'To do' },
  { value: 'done', label: 'Done' },
  { value: 'all', label: 'All' },
];

const CATEGORY_FILTER_OPTIONS: readonly { value: CategoryFilter; label: string }[] = [
  { value: 'any', label: 'Any' },
  ...CATEGORY_OPTIONS,
];

export default function TasksScreen() {
  const {
    activeTodos,
    completedTodos,
    todos,
    toggleTodo,
    deleteTodo,
    clearCompleted,
    isLoaded,
    loadFailed,
    retryLoad,
    saveError,
  } = useTodos();

  const [status, setStatus] = useState<StatusFilter>('todo');
  const [category, setCategory] = useState<CategoryFilter>('any');
  const finishedCount = useFinishedCount(completedTodos.length, todos.length, isLoaded);

  const visibleTodos = useMemo(() => {
    const byStatus = { todo: activeTodos, done: completedTodos, all: todos }[status];
    return category === 'any' ? byStatus : byStatus.filter((todo) => todo.category === category);
  }, [todos, activeTodos, completedTodos, status, category]);

  // "Clear done" follows the category filter, so it never deletes tasks from a hidden category.
  const clearCategory = category === 'any' ? undefined : category;
  const clearableCount = clearCategory
    ? completedTodos.filter((todo) => todo.category === clearCategory).length
    : completedTodos.length;

  const header = getHeader({
    isLoaded,
    loadFailed,
    open: activeTodos.length,
    done: completedTodos.length,
  });

  const renderEmpty = () => {
    if (loadFailed) {
      return (
        <EmptyState
          isError
          title="Couldn't load your tasks"
          message="They're still saved. The app just couldn't read them."
          action={{ label: 'Try again', onPress: retryLoad }}
        />
      );
    }
    if (!isLoaded) return undefined;
    if (todos.length === 0) {
      return <EmptyState title="Nothing here yet" message="Type your first task in the box above." />;
    }
    if (status === 'done') {
      return (
        <EmptyState
          title={clearCategory ? `Nothing done in ${clearCategory}` : 'Nothing done yet'}
          message="Tap a task's circle or swipe it right when you finish it."
        />
      );
    }
    if (clearCategory) {
      return (
        <EmptyState
          title={status === 'todo' ? `Nothing to do in ${clearCategory}` : `No ${clearCategory} tasks`}
          message={`Add one above and set its category to ${clearCategory}.`}
        />
      );
    }
    return (
      <EmptyState
        title="Nothing left to do"
        message="Add another task above, or look back at what you finished."
        action={{ label: 'See progress', onPress: () => router.push('/explore') }}
      />
    );
  };

  return (
    <ThemedView style={styles.screen}>
      <SafeAreaView edges={TabScreenEdges} style={styles.safeArea}>
        <KeyboardAvoidingView
          style={styles.fill}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <SaveErrorBanner />
          <FlatList
            data={visibleTodos}
            keyExtractor={(item) => item.id}
            contentContainerStyle={[styles.listContent, saveError !== null && styles.belowBanner]}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            ListHeaderComponent={
              <View style={styles.top}>
                <ScreenHeader
                  headline={header.headline}
                  detail={header.detail}
                  done={completedTodos.length}
                  total={todos.length}
                  waves={finishedCount}
                />
                <TaskComposer>
                  <View style={styles.filters}>
                    <View style={styles.statusRow}>
                      <ChoiceGroup
                        label="Filter by status"
                        options={STATUS_OPTIONS}
                        value={status}
                        onChange={setStatus}
                      />
                      {clearableCount > 0 && status !== 'todo' && (
                        <Button
                          label={`Clear done (${clearableCount})`}
                          accessibilityLabel={`Clear ${clearableCount} done ${clearCategory ? `${clearCategory} ` : ''}task${clearableCount === 1 ? '' : 's'}`}
                          onPress={() => clearCompleted(clearCategory)}
                        />
                      )}
                    </View>
                    <ChoiceGroup
                      label="Filter by category"
                      options={CATEGORY_FILTER_OPTIONS}
                      value={category}
                      onChange={setCategory}
                    />
                  </View>
                </TaskComposer>
              </View>
            }
            renderItem={({ item }) => (
              <TodoItem todo={item} onToggle={toggleTodo} onDelete={deleteTodo} />
            )}
            ItemSeparatorComponent={TodoDivider}
            ListEmptyComponent={renderEmpty()}
          />
        </KeyboardAvoidingView>
      </SafeAreaView>
    </ThemedView>
  );
}

function getHeader({
  isLoaded,
  loadFailed,
  open,
  done,
}: {
  isLoaded: boolean;
  loadFailed: boolean;
  open: number;
  done: number;
}) {
  if (loadFailed) return { headline: 'Tasks unavailable', detail: 'Try loading them again below.' };
  if (!isLoaded) return { headline: 'Tasks', detail: 'Loading…' };
  if (open + done === 0) return { headline: 'No tasks yet', detail: 'Add one to get started.' };
  return {
    headline: open === 0 ? 'All done' : `${open} to do`,
    detail: `${done} of ${open + done} done`,
  };
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
  },
  safeArea: {
    flex: 1,
    maxWidth: MaxContentWidth,
  },
  fill: {
    flex: 1,
  },
  listContent: {
    paddingTop: ScreenPadding.top,
    paddingBottom: ScreenPadding.bottom,
  },
  belowBanner: {
    paddingTop: Spacing.five,
  },
  top: {
    paddingHorizontal: Gutter,
    paddingBottom: Spacing.two,
    gap: Spacing.five,
  },
  filters: {
    gap: Spacing.three,
  },
  statusRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
});
