import { useEffect, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { useTheme } from '@/hooks/use-theme';

/** Beyond this many tasks the segments get too thin to count, so show one solid bar. */
const MAX_SEGMENTS = 20;

interface TaskSegmentsProps {
  done: number;
  total: number;
  /** Read by screen readers, e.g. "Work". */
  label: string;
  /** Each increase sends a wave through the segments. */
  waves?: number;
}

/** A progress bar with one segment for each task. */
export function TaskSegments({ done, total, label, waves = 0 }: TaskSegmentsProps) {
  const fills =
    total === 0 || total > MAX_SEGMENTS
      ? [total === 0 ? 0 : done / total]
      : Array.from({ length: total }, (_, index) => (index < done ? 1 : 0));

  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={{ min: 0, max: total, now: done, text: `${done} of ${total} done` }}
      style={styles.row}>
      {/* Adding or removing tasks starts fresh segments. Only ticking one off animates. */}
      {fills.map((fill, index) => (
        <Segment key={`${total}-${index}`} fill={fill} index={index} waves={waves} />
      ))}
    </View>
  );
}

function Segment({ fill, index, waves }: { fill: number; index: number; waves: number }) {
  const theme = useTheme();
  const filled = useSharedValue(fill);
  const lift = useSharedValue(0);
  const lastWave = useRef(waves);

  useEffect(() => {
    filled.value = withTiming(fill, { duration: 280 });
  }, [fill, filled]);

  useEffect(() => {
    if (waves === lastWave.current) return;
    lastWave.current = waves;
    lift.value = withDelay(
      200 + index * 45,
      withSequence(withTiming(-8, { duration: 140 }), withTiming(0, { duration: 260 }))
    );
  }, [waves, index, lift]);

  const liftStyle = useAnimatedStyle(() => ({ transform: [{ translateY: lift.value }] }));
  const fillStyle = useAnimatedStyle(() => ({ width: `${filled.value * 100}%` }));

  return (
    <Animated.View
      style={[styles.segment, { backgroundColor: theme.surfaceStrong }, liftStyle]}>
      <Animated.View style={[styles.fill, { backgroundColor: theme.accent }, fillStyle]} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 4,
  },
  segment: {
    flex: 1,
    height: 12,
    borderRadius: 6,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 6,
  },
});
