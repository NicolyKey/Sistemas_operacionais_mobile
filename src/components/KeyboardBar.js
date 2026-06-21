import React, { useState } from "react";
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { theme } from "../theme";

/** Campo para digitar texto no PC e teclas rápidas (Enter, Backspace, etc.). */
export function KeyboardBar({ send }) {
  const [text, setText] = useState("");

  const sendText = () => {
    if (text) {
      send({ type: "type_text", text });
      setText("");
    }
  };

  return (
    <View style={styles.card}>
      <Text style={styles.title}>Teclado</Text>
      <View style={styles.row}>
        <TextInput
          style={styles.input}
          placeholder="Digite e envie para o PC"
          placeholderTextColor={theme.textDim}
          value={text}
          onChangeText={setText}
          onSubmitEditing={sendText}
          returnKeyType="send"
        />
        <TouchableOpacity style={styles.sendBtn} onPress={sendText}>
          <Text style={styles.sendText}>Enviar</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.keysRow}>
        {[
          ["⏎", "enter"],
          ["⌫", "backspace"],
          ["Tab", "tab"],
          ["Esc", "escape"],
          ["↑", "up"],
          ["↓", "down"],
        ].map(([label, key]) => (
          <TouchableOpacity key={key} style={styles.key} onPress={() => send({ type: "press_key", key })}>
            <Text style={styles.keyText}>{label}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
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
  row: { flexDirection: "row", gap: 8 },
  input: {
    flex: 1,
    backgroundColor: theme.bg,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    color: theme.text,
    fontSize: 14,
  },
  sendBtn: { backgroundColor: theme.accent, borderRadius: 10, paddingHorizontal: 18, justifyContent: "center" },
  sendText: { color: "#fff", fontWeight: "700" },
  keysRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 12 },
  key: {
    backgroundColor: theme.surfaceAlt,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  keyText: { color: theme.text, fontWeight: "700", fontSize: 14 },
});
