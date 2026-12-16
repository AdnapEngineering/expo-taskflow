import type { TodoCategory, TodoPriority } from '@/hooks/use-todos';

export const CATEGORIES: readonly TodoCategory[] = ['Personal', 'Work', 'Errands'];

export const CATEGORY_OPTIONS = CATEGORIES.map((category) => ({
  value: category,
  label: category,
}));

export const PRIORITY_OPTIONS: readonly { value: TodoPriority; label: string }[] = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
];
