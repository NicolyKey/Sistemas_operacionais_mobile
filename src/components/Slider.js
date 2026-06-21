import React, { useMemo, useRef, useState } from "react";
import { PanResponder, StyleSheet, View } from "react-native";
import { theme } from "../theme";

/**
 * Slider simples baseado em PanResponder (sem dependências nativas).
 * @param {number} value      valor atual (min..max)
 * @param {number} min
 * @param {number} max
 * @param {function} onChange    chamado durante o arraste (atualização visual)
 * @param {function} onComplete  chamado ao soltar (hora de enviar ao servidor)
 */
export function Slider({ value, min = 0, max = 100, onChange, onComplete }) {
  const [width, setWidth] = useState(0);
  const latest = useRef(value);

  const valueFromX = (x) => {
    if (width <= 0) return value;
    const clamped = Math.max(0, Math.min(width, x));
    return Math.round(min + (clamped / width) * (max - min));
  };

  const responder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderGrant: (evt) => {
          const v = valueFromX(evt.nativeEvent.locationX);
          latest.current = v;
          onChange?.(v);
        },
        onPanResponderMove: (evt) => {
          const v = valueFromX(evt.nativeEvent.locationX);
          latest.current = v;
          onChange?.(v);
        },
        onPanResponderRelease: () => onComplete?.(latest.current),
      }),
    [width, min, max, onChange, onComplete]
  );

  const ratio = max > min ? (value - min) / (max - min) : 0;

  return (
    <View
      style={styles.track}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      {...responder.panHandlers}
    >
      <View style={[styles.fill, { width: `${Math.max(0, Math.min(1, ratio)) * 100}%` }]} />
      <View style={[styles.thumb, { left: `${Math.max(0, Math.min(1, ratio)) * 100}%` }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    height: 36,
    justifyContent: "center",
    backgroundColor: theme.surfaceAlt,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: theme.border,
    overflow: "visible",
  },
  fill: {
    position: "absolute",
    left: 0,
    height: "100%",
    backgroundColor: theme.accentDim,
    borderRadius: 18,
  },
  thumb: {
    position: "absolute",
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: theme.accent,
    marginLeft: -13,
    borderWidth: 2,
    borderColor: "#fff",
  },
});
