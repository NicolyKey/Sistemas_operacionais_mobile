import React, { useState } from "react";
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { theme } from "../theme";

// Apps de acesso rápido. O `name` precisa bater com os aliases do servidor (apps.js).
const QUICK_APPS = [
  { label: "Chrome", name: "chrome", icon: "🌐" },
  { label: "Edge", name: "edge", icon: "🧭" },
  { label: "Bloco de Notas", name: "notepad", icon: "📝" },
  { label: "Calculadora", name: "calc", icon: "🧮" },
  { label: "Explorador", name: "explorer", icon: "📁" },
  { label: "Configurações", name: "configuracoes", icon: "⚙️" },
  { label: "Spotify", name: "spotify", icon: "🎵" },
  { label: "Paint", name: "paint", icon: "🎨" },
];

/** Grade de apps + campo para abrir um executável customizado. */
export function AppLauncher({ send }) {
  const [custom, setCustom] = useState("");

  const openCustom = () => {
    const name = custom.trim();
    if (name) {
      send({ type: "open_app", name });
      setCustom("");
    }
  };

  return (
    <View style={styles.card}>
      <Text style={styles.title}>Aplicativos</Text>

      <View style={styles.grid}>
        {QUICK_APPS.map((app) => (
          <TouchableOpacity
            key={app.name}
            style={styles.tile}
            onPress={() => send({ type: "open_app", name: app.name })}
          >
            <Text style={styles.icon}>{app.icon}</Text>
            <Text style={styles.tileLabel} numberOfLines={1}>
              {app.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.customRow}>
        <TextInput
          style={styles.input}
          placeholder="Abrir outro (ex.: code, spotify)"
          placeholderTextColor={theme.textDim}
          value={custom}
          onChangeText={setCustom}
          autoCapitalize="none"
          onSubmitEditing={openCustom}
          returnKeyType="go"
        />
        <TouchableOpacity style={styles.openBtn} onPress={openCustom}>
          <Text style={styles.openBtnText}>Abrir</Text>
        </TouchableOpacity>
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
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  tile: {
    width: "22%",
    aspectRatio: 1,
    backgroundColor: theme.surfaceAlt,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: theme.border,
    alignItems: "center",
    justifyContent: "center",
    padding: 4,
  },
  icon: { fontSize: 24, marginBottom: 4 },
  tileLabel: { color: theme.textDim, fontSize: 10, textAlign: "center" },
  customRow: { flexDirection: "row", gap: 8, marginTop: 14 },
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
  openBtn: {
    backgroundColor: theme.accent,
    borderRadius: 10,
    paddingHorizontal: 18,
    justifyContent: "center",
  },
  openBtnText: { color: "#fff", fontWeight: "700" },
});
