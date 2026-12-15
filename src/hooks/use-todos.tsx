import * as SQLite from 'expo-sqlite';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Platform } from 'react-native';

export type TodoPriority = 'low' | 'medium' | 'high';
export type TodoCategory = 'Personal' | 'Work' | 'Errands';

export interface Todo {
  id: string;
  title: string;
  completed: boolean;
  priority: TodoPriority;
  category: TodoCategory;
  createdAt: number;
  completedAt?: number;
}

interface TodoRow {
  id: string;
  title: string;
  completed: number;
  priority: TodoPriority;
  category: TodoCategory;
  created_at: number;
  completed_at: number | null;
}

const DB_NAME = 'taskflow.db';
const WEB_STORAGE_KEY = 'taskflow-todos-v1';

const NATIVE_SAVE_ERROR = "Couldn't save your last change. The list shows what's saved.";
const WEB_SAVE_ERROR =
  "Couldn't save to this browser. Recent changes will be lost when you close this tab.";

// Bump when the seed contents change; PRAGMA user_version records which seed ran.
const SEED_VERSION = 1;

const INITIAL_TODOS: Todo[] = [
  {
    id: 'starter-1',
    title: 'Open TaskFlow and view todos',
    completed: false,
    priority: 'medium',
    category: 'Personal',
    createdAt: Date.now(),
  },
];

let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

async function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (!dbPromise) {
    dbPromise = (async () => {
      const db = await SQLite.openDatabaseAsync(DB_NAME);
      await db.execAsync(`
        PRAGMA journal_mode = WAL;
        CREATE TABLE IF NOT EXISTS todos (
          id TEXT PRIMARY KEY NOT NULL,
          title TEXT NOT NULL,
          completed INTEGER NOT NULL DEFAULT 0,
          priority TEXT NOT NULL DEFAULT 'medium',
          category TEXT NOT NULL DEFAULT 'Personal',
          created_at INTEGER NOT NULL,
          completed_at INTEGER
        );
      `);
      return db;
    })();
    // Don't cache a failed open, so the next call can retry.
    dbPromise.catch(() => {
      dbPromise = null;
    });
  }
  return dbPromise;
}

// expo-sqlite runs async calls on a concurrent queue, so overlapping writes can
// land out of order. Run the initial load and every write one at a time.
let dbQueue: Promise<unknown> = Promise.resolve();

function enqueueDbTask<T>(task: () => Promise<T>): Promise<T> {
  const result = dbQueue.then(task);
  dbQueue = result.catch(() => {});
  return result;
}

function rowToTodo(row: TodoRow): Todo {
  return {
    id: row.id,
    title: row.title,
    completed: Boolean(row.completed),
    priority: row.priority,
    category: row.category,
    createdAt: row.created_at,
    completedAt: row.completed_at ?? undefined,
  };
}

async function readTodos(): Promise<Todo[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<TodoRow>('SELECT * FROM todos ORDER BY created_at DESC');
  return rows.map(rowToTodo);
}

function parseWebTodos(raw: string): Todo[] | null {
  const stored: unknown = JSON.parse(raw);
  return Array.isArray(stored) ? (stored as Todo[]) : null;
}

/** Rejects if the native database can't be read, so a failure isn't mistaken for an empty list. */
async function initAndLoadTodos(): Promise<Todo[]> {
  if (Platform.OS === 'web') {
    try {
      const raw = globalThis.localStorage?.getItem(WEB_STORAGE_KEY);
      if (raw) {
        const stored = parseWebTodos(raw);
        if (stored) return stored;
        console.warn('Ignoring malformed todos in web storage');
      }
      globalThis.localStorage?.setItem(WEB_STORAGE_KEY, JSON.stringify(INITIAL_TODOS));
    } catch (err) {
      console.warn('Web storage fallback error:', err);
    }
    return INITIAL_TODOS;
  }

  const db = await getDatabase();
  const versionRow = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');

  // Seed exactly once per install. An empty table later means the user cleared it.
  if ((versionRow?.user_version ?? 0) < SEED_VERSION) {
    const countRow = await db.getFirstAsync<{ count: number }>(
      'SELECT COUNT(*) as count FROM todos'
    );
    await db.withTransactionAsync(async () => {
      if (!countRow || countRow.count === 0) {
        for (const todo of INITIAL_TODOS) {
          await db.runAsync(
            `INSERT OR REPLACE INTO todos (id, title, completed, priority, category, created_at, completed_at)
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            todo.id,
            todo.title,
            todo.completed ? 1 : 0,
            todo.priority,
            todo.category,
            todo.createdAt,
            todo.completedAt ?? null
          );
        }
      }
      await db.execAsync(`PRAGMA user_version = ${SEED_VERSION}`);
    });
  }

  return readTodos();
}

function saveWebTodos(todos: Todo[]): boolean {
  try {
    globalThis.localStorage.setItem(WEB_STORAGE_KEY, JSON.stringify(todos));
    return true;
  } catch (err) {
    console.warn('Failed to save todos to web storage:', err);
    return false;
  }
}

interface TodoContextValue {
  todos: Todo[];
  activeTodos: Todo[];
  completedTodos: Todo[];
  isLoaded: boolean;
  loadFailed: boolean;
  retryLoad: () => void;
  /** Message to show when a change couldn't be saved. */
  saveError: string | null;
  dismissSaveError: () => void;
  addTodo: (title: string, priority?: TodoPriority, category?: TodoCategory) => void;
  toggleTodo: (id: string) => void;
  deleteTodo: (id: string) => void;
  /** Deletes completed todos, or only those in one category. */
  clearCompleted: (category?: TodoCategory) => void;
}

const TodoContext = createContext<TodoContextValue | null>(null);

export function TodoProvider({ children }: { children: React.ReactNode }) {
  const [todos, setTodos] = useState<Todo[]>([]);
  const todosRef = useRef<Todo[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  // Counts local changes, so a resync can tell if one happened while it was reading.
  const changeCount = useRef(0);

  const replaceTodos = useCallback((next: Todo[]) => {
    todosRef.current = next;
    setTodos(next);
  }, []);

  const updateTodos = useCallback(
    (update: (current: Todo[]) => Todo[]) => {
      const next = update(todosRef.current);
      changeCount.current += 1;
      replaceTodos(next);
      if (Platform.OS === 'web') {
        setSaveError(saveWebTodos(next) ? null : WEB_SAVE_ERROR);
      }
    },
    [replaceTodos]
  );

  /** Makes the list match the database again after a failed write. */
  const resync = useCallback(async () => {
    try {
      let saved: Todo[];
      let startedAt: number;
      do {
        startedAt = changeCount.current;
        saved = await enqueueDbTask(readTodos);
      } while (startedAt !== changeCount.current);
      replaceTodos(saved);
    } catch (err) {
      console.warn('Failed to reload todos from SQLite:', err);
    }
  }, [replaceTodos]);

  const persist = useCallback(
    (action: string, write: (db: SQLite.SQLiteDatabase) => Promise<unknown>) => {
      if (Platform.OS === 'web') return;
      enqueueDbTask(async () => write(await getDatabase())).catch((err) => {
        console.warn(`Failed to ${action} in SQLite:`, err);
        setSaveError(NATIVE_SAVE_ERROR);
        void resync();
      });
    },
    [resync]
  );

  const dismissSaveError = useCallback(() => setSaveError(null), []);

  const load = useCallback(() => {
    enqueueDbTask(initAndLoadTodos)
      .then((loaded) => {
        // Keep anything added while loading; its insert is queued behind this load.
        const current = todosRef.current;
        const currentIds = new Set(current.map((todo) => todo.id));
        replaceTodos([...current, ...loaded.filter((todo) => !currentIds.has(todo.id))]);
        setIsLoaded(true);
      })
      .catch((err) => {
        console.warn('Failed to load todos from SQLite:', err);
        setLoadFailed(true);
      });
  }, [replaceTodos]);

  const retryLoad = useCallback(() => {
    setLoadFailed(false);
    load();
  }, [load]);

  useEffect(load, [load]);

  // Follow changes made in other tabs, so this tab doesn't overwrite them with a stale list.
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const handleStorage = (event: StorageEvent) => {
      if (event.key !== WEB_STORAGE_KEY || !event.newValue) return;
      try {
        const stored = parseWebTodos(event.newValue);
        if (stored) replaceTodos(stored);
      } catch (err) {
        console.warn('Ignoring malformed todos from another tab:', err);
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, [replaceTodos]);

  const addTodo = useCallback(
    (title: string, priority: TodoPriority = 'medium', category: TodoCategory = 'Personal') => {
      const trimmed = title.trim();
      if (!trimmed) return;
      const newTodo: Todo = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        title: trimmed,
        completed: false,
        priority,
        category,
        createdAt: Date.now(),
      };

      updateTodos((current) => [newTodo, ...current]);

      persist('insert todo', (db) =>
        db.runAsync(
          `INSERT INTO todos (id, title, completed, priority, category, created_at, completed_at)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          newTodo.id,
          newTodo.title,
          0,
          newTodo.priority,
          newTodo.category,
          newTodo.createdAt,
          null
        )
      );
    },
    [updateTodos, persist]
  );

  const toggleTodo = useCallback(
    (id: string) => {
      const currentTodo = todosRef.current.find((todo) => todo.id === id);
      if (!currentTodo) return;

      const completed = !currentTodo.completed;
      const completedAt = completed ? Date.now() : null;
      updateTodos((current) =>
        current.map((todo) =>
          todo.id === id
            ? {
                ...todo,
                completed,
                completedAt: completedAt ?? undefined,
              }
            : todo
        )
      );

      persist('toggle todo', (db) =>
        db.runAsync(
          'UPDATE todos SET completed = ?, completed_at = ? WHERE id = ?',
          completed ? 1 : 0,
          completedAt,
          id
        )
      );
    },
    [updateTodos, persist]
  );

  const deleteTodo = useCallback(
    (id: string) => {
      if (!todosRef.current.some((todo) => todo.id === id)) return;
      updateTodos((current) => current.filter((todo) => todo.id !== id));
      persist('delete todo', (db) => db.runAsync('DELETE FROM todos WHERE id = ?', id));
    },
    [updateTodos, persist]
  );

  const clearCompleted = useCallback(
    (category?: TodoCategory) => {
      const shouldClear = (todo: Todo) =>
        todo.completed && (!category || todo.category === category);
      if (!todosRef.current.some(shouldClear)) return;
      updateTodos((current) => current.filter((todo) => !shouldClear(todo)));
      persist('clear completed todos', (db) =>
        category
          ? db.runAsync('DELETE FROM todos WHERE completed = 1 AND category = ?', category)
          : db.runAsync('DELETE FROM todos WHERE completed = 1')
      );
    },
    [updateTodos, persist]
  );

  const activeTodos = useMemo(() => todos.filter((todo) => !todo.completed), [todos]);
  const completedTodos = useMemo(
    () =>
      todos
        .filter((todo) => todo.completed)
        .sort((a, b) => (b.completedAt ?? b.createdAt) - (a.completedAt ?? a.createdAt)),
    [todos]
  );

  const value = useMemo(
    () => ({
      todos,
      activeTodos,
      completedTodos,
      isLoaded,
      loadFailed,
      retryLoad,
      saveError,
      dismissSaveError,
      addTodo,
      toggleTodo,
      deleteTodo,
      clearCompleted,
    }),
    [
      todos,
      activeTodos,
      completedTodos,
      isLoaded,
      loadFailed,
      retryLoad,
      saveError,
      dismissSaveError,
      addTodo,
      toggleTodo,
      deleteTodo,
      clearCompleted,
    ]
  );

  return <TodoContext.Provider value={value}>{children}</TodoContext.Provider>;
}

export function useTodos(): TodoContextValue {
  const ctx = useContext(TodoContext);
  if (!ctx) {
    throw new Error('useTodos must be used within a TodoProvider');
  }
  return ctx;
}
