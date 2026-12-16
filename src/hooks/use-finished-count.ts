import * as Haptics from 'expo-haptics';
import { useEffect, useRef, useState } from 'react';

/**
 * Counts how many times the last open task was checked off, with a success
 * haptic each time. Loading, deleting or clearing tasks doesn't count.
 */
export function useFinishedCount(done: number, total: number, isLoaded: boolean): number {
  const [count, setCount] = useState(0);
  const previous = useRef<{ done: number; total: number } | null>(null);

  useEffect(() => {
    if (!isLoaded) return;
    const prev = previous.current;
    previous.current = { done, total };
    const justFinished =
      prev !== null && total > 0 && prev.total === total && prev.done < total && done === total;
    if (!justFinished) return;

    setCount((current) => current + 1);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch((error) =>
      console.warn('Failed to provide success haptic feedback:', error)
    );
  }, [done, total, isLoaded]);

  return count;
}
