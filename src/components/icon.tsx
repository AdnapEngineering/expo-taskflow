import { StyleSheet, View, type ColorValue } from 'react-native';

interface IconProps {
  name: 'check' | 'close';
  color: ColorValue;
}

/** Icons drawn from the same rounded bars as the app icon, so their weight always matches. */
export function Icon({ name, color }: IconProps) {
  const bars = name === 'check' ? [styles.checkShort, styles.checkLong] : [styles.closeA, styles.closeB];

  return (
    <View style={styles.box} pointerEvents="none">
      {bars.map((bar, index) => (
        <View key={index} style={[styles.bar, bar, { backgroundColor: color }]} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    width: 16,
    height: 16,
  },
  bar: {
    position: 'absolute',
    height: 2.5,
    borderRadius: 1.25,
  },
  checkShort: {
    width: 7,
    left: 0.75,
    top: 8.75,
    transform: [{ rotate: '45deg' }],
  },
  checkLong: {
    width: 12,
    left: 4,
    top: 6.75,
    transform: [{ rotate: '-50deg' }],
  },
  closeA: {
    width: 13,
    height: 2,
    left: 1.5,
    top: 7,
    transform: [{ rotate: '45deg' }],
  },
  closeB: {
    width: 13,
    height: 2,
    left: 1.5,
    top: 7,
    transform: [{ rotate: '-45deg' }],
  },
});
