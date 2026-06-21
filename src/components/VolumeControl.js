import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { theme } from "../theme";

/**
 * Controle de volume: botões +/-, presets rápidos e mudo.
 * `volume` e `muted` vêm do estado refletido pelo servidor.
 */
export function VolumeControl({ send, volume, muted }) {
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.title}>Volume</Text>
        <Text style={styles.value}>{muted ? "Mudo" : `${volume ?? "--"}%`}</Text>
      </View>

      {/* Barra visual do volume atual */}
      <View style={styles.barTrack}>
        <View style={[styles.barFill, { width: `${muted ? 0 : volume ?? 0}%` }]} />
      </View>

      <View style={styles.row}>
        <BigButton label="–10" onPress={() => send({ type: "volume_adjust", delta: -10 })} />
        <BigButton label="+10" onPress={() => send({ type: "volume_adjust", delta: 10 })} />
        <BigButton
          label={muted ? "🔇" : "🔊"}
          highlight={muted}
          onPress={() => send({ type: "volume_mute" })}
        />
      </View>

      <View style={styles.presetRow}>
        {[0, 25, 50, 75, 100].map((p) => (
          <TouchableOpacity
            key={p}
            style={styles.preset}
            onPress={() => send({ type: "volume_set", value: p })}
          >
            <Text style={styles.presetText}>{p}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

function BigButton({ label, onPress, highlight }) {
  return (
    <TouchableOpacity
      style={[styles.big, highlight && styles.bigActive]}
      onPress={onPress}
    >
      <Text style={styles.bigText}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: theme.border,
    padding: 16,
  },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "baseline" },
  title: { color: theme.text, fontSize: 16, fontWeight: "700" },
  value: { color: theme.accent, fontSize: 16, fontWeight: "700" },
  barTrack: {
    height: 8,
    backgroundColor: theme.surfaceAlt,
    borderRadius: 4,
    marginVertical: 14,
    overflow: "hidden",
  },
  barFill: { height: "100%", backgroundColor: theme.accent, borderRadius: 4 },
  row: { flexDirection: "row", gap: 10 },
  big: {
    flex: 1,
    backgroundColor: theme.surfaceAlt,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: theme.border,
    paddingVertical: 16,
    alignItems: "center",
  },
  bigActive: { backgroundColor: theme.accentDim, borderColor: theme.accent },
  bigText: { color: theme.text, fontSize: 18, fontWeight: "700" },
  presetRow: { flexDirection: "row", gap: 8, marginTop: 10 },
  preset: {
    flex: 1,
    backgroundColor: theme.bg,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: theme.border,
    paddingVertical: 10,
    alignItems: "center",
  },
  presetText: { color: theme.textDim, fontSize: 13, fontWeight: "600" },
});
