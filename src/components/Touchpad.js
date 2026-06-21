import React, { useMemo, useRef } from "react";
import { PanResponder, StyleSheet, Text, View } from "react-native";
import { theme } from "../theme";

/**
 * Área de touchpad. Um dedo = mover o mouse; dois dedos = scroll.
 * Toque rápido = clique esquerdo. Envia comandos via `send`.
 */
export function Touchpad({ send }) {
  // Guarda a última posição para calcular o delta de movimento.
  const last = useRef({ x: 0, y: 0 });
  const moved = useRef(false);
  const startTime = useRef(0);

  const responder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,

        onPanResponderGrant: (evt) => {
          const t = evt.nativeEvent.touches;
          last.current = { x: t[0].pageX, y: t[0].pageY };
          moved.current = false;
          startTime.current = Date.now();
        },

        onPanResponderMove: (evt) => {
          const touches = evt.nativeEvent.touches;
          const t = touches[0];
          const dx = t.pageX - last.current.x;
          const dy = t.pageY - last.current.y;
          last.current = { x: t.pageX, y: t.pageY };

          if (Math.abs(dx) > 1 || Math.abs(dy) > 1) moved.current = true;

          if (touches.length >= 2) {
            // Dois dedos -> scroll (invertido para sensação natural).
            send({ type: "mouse_scroll", dy: -dy * 0.5 });
          } else {
            send({ type: "mouse_move", dx, dy });
          }
        },

        onPanResponderRelease: () => {
          const elapsed = Date.now() - startTime.current;
          // Toque curto e sem arrastar = clique.
          if (!moved.current && elapsed < 250) {
            send({ type: "mouse_click", button: "left" });
          }
        },
      }),
    [send]
  );

  return (
    <View style={styles.wrap}>
      <View style={styles.pad} {...responder.panHandlers}>
        <Text style={styles.hint}>Touchpad</Text>
        <Text style={styles.subhint}>
          1 dedo: mover · toque: clique{"\n"}2 dedos: rolar
        </Text>
      </View>

      <View style={styles.buttonsRow}>
        <ClickButton label="Clique esquerdo" onPress={() => send({ type: "mouse_click", button: "left" })} />
        <ClickButton label="Direito" onPress={() => send({ type: "mouse_click", button: "right" })} />
      </View>
    </View>
  );
}

function ClickButton({ label, onPress }) {
  return (
    <View style={styles.btnOuter}>
      <Text
        suppressHighlighting
        onPress={onPress}
        style={styles.btn}
      >
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1 },
  pad: {
    flex: 1,
    backgroundColor: theme.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: theme.border,
    alignItems: "center",
    justifyContent: "center",
  },
  hint: { color: theme.textDim, fontSize: 18, fontWeight: "600" },
  subhint: { color: theme.textDim, fontSize: 12, textAlign: "center", marginTop: 8, opacity: 0.7 },
  buttonsRow: { flexDirection: "row", gap: 10, marginTop: 10 },
  btnOuter: { flex: 1 },
  btn: {
    textAlign: "center",
    color: theme.text,
    backgroundColor: theme.surfaceAlt,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: 12,
    paddingVertical: 14,
    fontSize: 14,
    fontWeight: "600",
    overflow: "hidden",
  },
});
