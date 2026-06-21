import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { theme } from "../theme";

/** Controles de mídia (play/pause, anterior, próxima, stop) via teclas de mídia. */
export function MediaControl({ send }) {
  return (
    <View style={styles.card}>
      <Text style={styles.title}>Mídia</Text>
      <View style={styles.row}>
        <MediaBtn label="⏮" onPress={() => send({ type: "media", action: "prev" })} />
        <MediaBtn label="⏯" primary onPress={() => send({ type: "media", action: "playpause" })} />
        <MediaBtn label="⏭" onPress={() => send({ type: "media", action: "next" })} />
        <MediaBtn label="⏹" onPress={() => send({ type: "media", action: "stop" })} />
      </View>
      <Text style={styles.note}>
        Controla o player de mídia ativo (Spotify, YouTube, etc.).
      </Text>
    </View>
  );
}

function MediaBtn({ label, onPress, primary }) {
  return (
    <TouchableOpacity style={[styles.btn, primary && styles.btnPrimary]} onPress={onPress}>
      <Text style={[styles.btnText, primary && styles.btnTextPrimary]}>{label}</Text>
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
  title: { color: theme.text, fontSize: 16, fontWeight: "700", marginBottom: 12 },
  row: { flexDirection: "row", gap: 10 },
  btn: {
    flex: 1,
    backgroundColor: theme.surfaceAlt,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: theme.border,
    paddingVertical: 18,
    alignItems: "center",
  },
  btnPrimary: { backgroundColor: theme.accent, borderColor: theme.accent },
  btnText: { color: theme.text, fontSize: 22 },
  btnTextPrimary: { color: "#fff" },
  note: { color: theme.textDim, fontSize: 12, marginTop: 10 },
});
