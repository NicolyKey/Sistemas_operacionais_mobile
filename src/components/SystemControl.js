import React, { useEffect, useState } from "react";
import { Alert, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { theme } from "../theme";
import { Slider } from "./Slider";

// Ações de energia. `confirm` exige diálogo antes de executar.
const POWER_ACTIONS = [
  { action: "lock", label: "Bloquear", icon: "🔒", confirm: false },
  { action: "sleep", label: "Suspender", icon: "🌙", confirm: false },
  { action: "logoff", label: "Sair", icon: "🚪", confirm: true },
  { action: "restart", label: "Reiniciar", icon: "🔄", confirm: true, danger: true },
  { action: "shutdown", label: "Desligar", icon: "⏻", confirm: true, danger: true },
];

/**
 * Painel de sistema: dashboard (CPU/RAM/bateria), brilho e energia.
 * Faz polling de `system_get` enquanto montado e lê `lastMessage`.
 */
export function SystemControl({ send, lastMessage }) {
  const [stats, setStats] = useState(null);
  const [brightness, setBrightness] = useState(null);
  const [brightnessSupported, setBrightnessSupported] = useState(true);

  // Polling das estatísticas a cada 2s + brilho inicial.
  useEffect(() => {
    send({ type: "system_get" });
    send({ type: "brightness_get" });
    const id = setInterval(() => send({ type: "system_get" }), 2000);
    return () => clearInterval(id);
  }, [send]);

  // Reage às respostas do servidor.
  useEffect(() => {
    if (!lastMessage) return;
    if (lastMessage.type === "system_stats") {
      setStats(lastMessage);
    } else if (lastMessage.type === "brightness_state") {
      setBrightnessSupported(lastMessage.supported !== false);
      if (typeof lastMessage.value === "number") setBrightness(lastMessage.value);
    }
  }, [lastMessage]);

  const onPower = (item) => {
    const fire = () => send({ type: "power", action: item.action });
    if (!item.confirm) return fire();
    Alert.alert(item.label, `Confirmar "${item.label}" no PC?`, [
      { text: "Cancelar", style: "cancel" },
      { text: item.label, style: item.danger ? "destructive" : "default", onPress: fire },
    ]);
  };

  const bat = stats?.battery;

  return (
    <>
      {/* Dashboard */}
      <View style={styles.card}>
        <Text style={styles.title}>Status do PC</Text>
        <View style={styles.statsRow}>
          <Stat label="CPU" value={stats ? `${stats.cpu}%` : "--"} />
          <Stat
            label="RAM"
            value={stats ? `${stats.mem.percent}%` : "--"}
            sub={stats ? `${stats.mem.usedGB}/${stats.mem.totalGB} GB` : ""}
          />
          <Stat
            label="Bateria"
            value={bat?.hasBattery ? `${bat.percent}%` : "—"}
            sub={bat?.hasBattery ? (bat.charging ? "carregando" : "na bateria") : "sem bateria"}
          />
        </View>
      </View>

      {/* Brilho */}
      <View style={styles.card}>
        <View style={styles.header}>
          <Text style={styles.title}>Brilho</Text>
          <Text style={styles.value}>{brightnessSupported ? `${brightness ?? "--"}%` : "n/d"}</Text>
        </View>
        {brightnessSupported ? (
          <Slider
            value={brightness ?? 50}
            onChange={setBrightness}
            onComplete={(v) => send({ type: "brightness_set", value: v })}
          />
        ) : (
          <Text style={styles.note}>Este monitor não permite ajuste de brilho por software.</Text>
        )}
      </View>

      {/* Energia */}
      <View style={styles.card}>
        <Text style={styles.title}>Energia</Text>
        <View style={styles.powerGrid}>
          {POWER_ACTIONS.map((item) => (
            <TouchableOpacity
              key={item.action}
              style={[styles.powerBtn, item.danger && styles.powerDanger]}
              onPress={() => onPower(item)}
            >
              <Text style={styles.powerIcon}>{item.icon}</Text>
              <Text style={[styles.powerLabel, item.danger && styles.powerLabelDanger]}>
                {item.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </>
  );
}

function Stat({ label, value, sub }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
      {!!sub && <Text style={styles.statSub}>{sub}</Text>}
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
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "baseline", marginBottom: 12 },
  value: { color: theme.accent, fontSize: 16, fontWeight: "700" },
  note: { color: theme.textDim, fontSize: 13 },
  statsRow: { flexDirection: "row", gap: 10 },
  stat: {
    flex: 1,
    backgroundColor: theme.bg,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: theme.border,
    paddingVertical: 14,
    alignItems: "center",
  },
  statValue: { color: theme.text, fontSize: 22, fontWeight: "800" },
  statLabel: { color: theme.textDim, fontSize: 12, marginTop: 2 },
  statSub: { color: theme.textDim, fontSize: 10, marginTop: 2, opacity: 0.8 },
  powerGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  powerBtn: {
    width: "30%",
    backgroundColor: theme.surfaceAlt,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: theme.border,
    paddingVertical: 14,
    alignItems: "center",
    gap: 6,
  },
  powerDanger: { borderColor: theme.danger },
  powerIcon: { fontSize: 22 },
  powerLabel: { color: theme.text, fontSize: 12, fontWeight: "600" },
  powerLabelDanger: { color: theme.danger },
});
