import { router } from 'expo-router';
import { useMemo } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/button';
import { EmptyState } from '@/components/empty-state';
import { SaveErrorBanner } from '@/components/save-error-banner';
import { ScreenHeader } from '@/components/screen-header';
import { TaskSegments } from '@/components/task-segments';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { TodoDivider, TodoItem } from '@/components/todo-item';
import { CATEGORIES } from '@/constants/task-options';
import { Gutter, MaxContentWidth, ScreenPadding, Spacing, TabScreenEdges } from '@/constants/theme';
import { useTodos } from '@/hooks/use-todos';
import { completionPercent } from '@/utils/percent';

export default function ProgressScreen() {
  const {
    todos,
    completedTodos,
    isLoaded,
    loadFailed,
    retryLoad,
    saveError,
    toggleTodo,
    deleteTodo,
    clearCompleted,
  } = useTodos();

  const done = completedTodos.length;
  const total = todos.length;

  const categories = useMemo(
    () =>
      CATEGORIES.map((category) => {
        const inCategory = todos.filter((todo) => todo.category === category);
        return {
          category,
          total: inCategory.length,
          done: inCategory.filter((todo) => todo.completed).length,
        };
      }),
    [todos]
  );

  const header = loadFailed
    ? // Zeros here would read as "no tasks" when the truth is unknown.
      { headline: 'Progress unavailable', detail: 'Try loading your tasks again below.' }
    : !isLoaded
      ? { headline: 'Progress', detail: 'Loading…' }
      : total === 0
        ? { headline: 'No progress yet', detail: 'Add a task to start tracking it.' }
        : {
            headline: `${completionPercent(done, total)}% done`,
            detail: `${done} of ${total} task${total === 1 ? '' : 's'}`,
          };

  return (
    <ThemedView style={styles.screen}>
      <SafeAreaView edges={TabScreenEdges} style={styles.safeArea}>
        <SaveErrorBanner />
        <FlatList
          data={completedTodos}
          keyExtractor={(item) => item.id}
          contentContainerStyle={[styles.listContent, saveError !== null && styles.belowBanner]}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            <View style={styles.top}>
              <ScreenHeader {...header} done={done} total={total} />

              {total > 0 && (
                <View style={styles.categories}>
                  {categories.map((item) => (
                    <View key={item.category} style={styles.category}>
                      <View style={styles.categoryText}>
                        <ThemedText type="heading">{item.category}</ThemedText>
                        <ThemedText themeColor="textSecondary">
                          {item.total === 0 ? 'No tasks' : `${item.done} of ${item.total} done`}
                        </ThemedText>
                      </View>
                      <TaskSegments label={item.category} done={item.done} total={item.total} />
                    </View>
                  ))}
                </View>
              )}

              {done > 0 && (
                <View style={styles.doneHeader}>
                  <ThemedText type="heading" accessibilityRole="header">
                    Done
                  </ThemedText>
                  <Button
                    label={`Clear done (${done})`}
                    accessibilityLabel={`Clear ${done} done task${done === 1 ? '' : 's'}`}
                    onPress={() => clearCompleted()}
                  />
                </View>
              )}
            </View>
          }
          renderItem={({ item }) => (
            <TodoItem todo={item} onToggle={toggleTodo} onDelete={deleteTodo} />
          )}
          ItemSeparatorComponent={TodoDivider}
          ListEmptyComponent={
            loadFailed ? (
              <EmptyState
                isError
                title="Couldn't load your tasks"
                message="They're still saved. The app just couldn't read them."
                action={{ label: 'Try again', onPress: retryLoad }}
              />
            ) : isLoaded ? (
              <EmptyState
                title="Nothing done yet"
                message="Tasks you finish will show up here."
                action={{ label: 'Go to tasks', onPress: () => router.push('/') }}
              />
            ) : undefined
          }
        />
      </SafeAreaView>
    </ThemedView>
  );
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
    gap: Spacing.six,
  },
  categories: {
    gap: Spacing.five,
  },
  category: {
    gap: Spacing.two,
  },
  categoryText: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  doneHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
});
