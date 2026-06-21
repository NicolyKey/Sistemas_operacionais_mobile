import AsyncStorage from "@react-native-async-storage/async-storage";
import { StatusBar } from "expo-status-bar";
import React, { useEffect, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { AppLauncher } from "./src/components/AppLauncher";
import { ConnectBar } from "./src/components/ConnectBar";
import { KeyboardBar } from "./src/components/KeyboardBar";
import { MediaControl } from "./src/components/MediaControl";
import { SystemControl } from "./src/components/SystemControl";
import { Touchpad } from "./src/components/Touchpad";
import { VolumeControl } from "./src/components/VolumeControl";
import { useConnection } from "./src/connection";
import { theme } from "./src/theme";

const STORAGE_KEY = "nicc2.config.v1";
const DEFAULT_CONFIG = { ip: "", port: "8787", token: "1234" };

const TABS = [
  { key: "mouse", label: "Mouse" },
  { key: "media", label: "Mídia" },
  { key: "apps", label: "Apps" },
  { key: "system", label: "Sistema" },
];

export default function App() {
  const [config, setConfigState] = useState(DEFAULT_CONFIG);
  const [enabled, setEnabled] = useState(false);
  const [tab, setTab] = useState("mouse");
  const [loaded, setLoaded] = useState(false);
  const [volState, setVolState] = useState({ volume: null, muted: false });

  // Carrega config salva ao iniciar.
  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((raw) => {
      if (raw) {
        try {
          const saved = JSON.parse(raw);
          setConfigState({ ...DEFAULT_CONFIG, ...saved });
          if (saved.ip) setEnabled(true);
        } catch {}
      }
      setLoaded(true);
    });
  }, []);

  const setConfig = (next) => {
    setConfigState(next);
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  };

  const { status, lastMessage, send } = useConnection(
    config.ip,
    Number(config.port),
    config.token,
    enabled && loaded
  );

  // Pede o estado do volume assim que conecta.
  useEffect(() => {
    if (status === "connected") send({ type: "volume_get" });
  }, [status, send]);

  // Reflete atualizações de volume vindas do servidor.
  useEffect(() => {
    if (lastMessage?.type === "volume_state") {
      setVolState((prev) => ({
        volume: lastMessage.volume ?? prev.volume,
        muted: lastMessage.muted ?? prev.muted,
      }));
    }
  }, [lastMessage]);

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="light" />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View style={styles.container}>
          <Text style={styles.brand}>nicc2 Remote</Text>

          <ConnectBar
            config={config}
            setConfig={setConfig}
            status={status}
            enabled={enabled}
            setEnabled={setEnabled}
          />

          <View style={styles.tabs}>
            {TABS.map((t) => (
              <TouchableOpacity
                key={t.key}
                style={[styles.tab, tab === t.key && styles.tabActive]}
                onPress={() => setTab(t.key)}
              >
                <Text style={[styles.tabText, tab === t.key && styles.tabTextActive]}>
                  {t.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {tab === "mouse" ? (
            // O touchpad ocupa o espaço todo; o teclado fica logo abaixo.
            <View style={styles.mouseArea}>
              <Touchpad send={send} />
              <View style={{ height: 12 }} />
              <KeyboardBar send={send} />
            </View>
          ) : (
            <ScrollView style={{ flex: 1 }} contentContainerStyle={{ gap: 12, paddingBottom: 24 }}>
              {tab === "media" && (
                <>
                  <MediaControl send={send} />
                  <VolumeControl send={send} volume={volState.volume} muted={volState.muted} />
                </>
              )}
              {tab === "apps" && <AppLauncher send={send} />}
              {tab === "system" && <SystemControl send={send} lastMessage={lastMessage} />}
            </ScrollView>
          )}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: theme.bg },
  container: { flex: 1, padding: 16, gap: 12 },
  brand: { color: theme.text, fontSize: 22, fontWeight: "800", textAlign: "center" },
  tabs: {
    flexDirection: "row",
    backgroundColor: theme.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: theme.border,
    padding: 4,
    gap: 4,
  },
  tab: { flex: 1, paddingVertical: 10, borderRadius: 9, alignItems: "center" },
  tabActive: { backgroundColor: theme.accent },
  tabText: { color: theme.textDim, fontWeight: "700" },
  tabTextActive: { color: "#fff" },
  mouseArea: { flex: 1 },
});
