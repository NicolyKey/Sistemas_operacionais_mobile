import React, { useState } from "react";
import {
  ActivityIndicator,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { discoverServers } from "../discovery";
import { theme } from "../theme";
import { QRScanner } from "./QRScanner";

const STATUS_LABEL = {
  connected: "Conectado",
  connecting: "Conectando...",
  disconnected: "Desconectado",
  error: "Erro de conexão",
};

const STATUS_COLOR = {
  connected: theme.ok,
  connecting: theme.accent,
  disconnected: theme.textDim,
  error: theme.danger,
};

/**
 * Barra superior com status da conexão e um modal para editar
 * IP / porta / token, ler QR code e descobrir o PC automaticamente.
 */
export function ConnectBar({ config, setConfig, status, enabled, setEnabled }) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(config);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [results, setResults] = useState(null); // null | array

  const openSheet = () => {
    setDraft(config);
    setResults(null);
    setOpen(true);
  };

  const save = () => {
    setConfig(draft);
    setOpen(false);
  };

  // QR lido: aplica config e já conecta.
  const onScanned = (data) => {
    const next = { ip: data.ip, port: data.port || "8787", token: data.token || draft.token };
    setDraft(next);
    setConfig(next);
    setEnabled(true);
  };

  // Varredura da rede local procurando o servidor.
  const scanNetwork = async () => {
    setScanning(true);
    setResults(null);
    setProgress(0);
    try {
      const found = await discoverServers(Number(draft.port) || 8787, {
        onProgress: (done, total) => setProgress(Math.round((done / total) * 100)),
      });
      setResults(found);
      // Se achou exatamente um, já preenche.
      if (found.length === 1) {
        setDraft((d) => ({ ...d, ip: found[0].ip, port: String(found[0].port) }));
      }
    } finally {
      setScanning(false);
    }
  };

  const pickResult = (server) => {
    setDraft((d) => ({ ...d, ip: server.ip, port: String(server.port) }));
    setResults(null);
  };

  return (
    <>
      <TouchableOpacity style={styles.bar} onPress={openSheet}>
        <View style={[styles.dot, { backgroundColor: STATUS_COLOR[status] }]} />
        <View style={{ flex: 1 }}>
          <Text style={styles.barTitle}>{STATUS_LABEL[status]}</Text>
          <Text style={styles.barSub}>
            {config.ip ? `${config.ip}:${config.port}` : "Toque para configurar"}
          </Text>
        </View>
        <Text style={styles.gear}>⚙️</Text>
      </TouchableOpacity>

      <Modal visible={open} animationType="slide" transparent onRequestClose={() => setOpen(false)}>
        <View style={styles.backdrop}>
          <View style={styles.sheet}>
            <Text style={styles.sheetTitle}>Conexão com o PC</Text>

            {/* Ações rápidas de pareamento */}
            <View style={styles.quickRow}>
              <TouchableOpacity style={styles.quickBtn} onPress={() => setScannerOpen(true)}>
                <Text style={styles.quickIcon}>📷</Text>
                <Text style={styles.quickText}>Ler QR code</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.quickBtn} onPress={scanNetwork} disabled={scanning}>
                <Text style={styles.quickIcon}>📡</Text>
                <Text style={styles.quickText}>Procurar na rede</Text>
              </TouchableOpacity>
            </View>

            {/* Status / resultados da varredura */}
            {scanning && (
              <View style={styles.scanBox}>
                <ActivityIndicator color={theme.accent} />
                <Text style={styles.scanText}>Procurando... {progress}%</Text>
              </View>
            )}
            {results && !scanning && (
              <View style={styles.scanBox}>
                {results.length === 0 ? (
                  <Text style={styles.scanText}>Nenhum PC encontrado. Verifique o Wi-Fi e a porta.</Text>
                ) : (
                  results.map((s) => (
                    <TouchableOpacity key={s.ip} style={styles.resultItem} onPress={() => pickResult(s)}>
                      <Text style={styles.resultName}>{s.name}</Text>
                      <Text style={styles.resultIp}>{s.ip}:{s.port}</Text>
                    </TouchableOpacity>
                  ))
                )}
              </View>
            )}

            <Field label="IP do PC" value={draft.ip} keyboardType="numeric"
              placeholder="192.168.0.10"
              onChangeText={(ip) => setDraft({ ...draft, ip })} />

            <Field label="Porta" value={String(draft.port)} keyboardType="numeric"
              placeholder="8787"
              onChangeText={(port) => setDraft({ ...draft, port: port.replace(/[^0-9]/g, "") })} />

            <Field label="Token" value={draft.token}
              placeholder="1234"
              onChangeText={(token) => setDraft({ ...draft, token })} />

            <TouchableOpacity style={styles.saveBtn} onPress={save}>
              <Text style={styles.saveText}>Salvar</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.toggleBtn, enabled ? styles.toggleOn : styles.toggleOff]}
              onPress={() => setEnabled(!enabled)}
            >
              <Text style={styles.toggleText}>{enabled ? "Desconectar" : "Conectar"}</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => setOpen(false)}>
              <Text style={styles.close}>Fechar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <QRScanner visible={scannerOpen} onClose={() => setScannerOpen(false)} onScanned={onScanned} />
    </>
  );
}

function Field({ label, ...props }) {
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        style={styles.input}
        placeholderTextColor={theme.textDim}
        autoCapitalize="none"
        autoCorrect={false}
        {...props}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: theme.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: theme.border,
    padding: 14,
    gap: 12,
  },
  dot: { width: 12, height: 12, borderRadius: 6 },
  barTitle: { color: theme.text, fontWeight: "700", fontSize: 15 },
  barSub: { color: theme.textDim, fontSize: 12, marginTop: 2 },
  gear: { fontSize: 20 },
  backdrop: { flex: 1, backgroundColor: "rgba(0,0,0,0.6)", justifyContent: "flex-end" },
  sheet: {
    backgroundColor: theme.surface,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    padding: 22,
    paddingBottom: 36,
    gap: 14,
  },
  sheetTitle: { color: theme.text, fontSize: 20, fontWeight: "800", marginBottom: 4 },
  quickRow: { flexDirection: "row", gap: 10 },
  quickBtn: {
    flex: 1,
    backgroundColor: theme.surfaceAlt,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
    gap: 4,
  },
  quickIcon: { fontSize: 22 },
  quickText: { color: theme.text, fontWeight: "600", fontSize: 13 },
  scanBox: {
    backgroundColor: theme.bg,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: theme.border,
    padding: 12,
    gap: 8,
    flexDirection: "column",
  },
  scanText: { color: theme.textDim, fontSize: 13, textAlign: "center" },
  resultItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: theme.surfaceAlt,
    borderRadius: 10,
    padding: 12,
  },
  resultName: { color: theme.text, fontWeight: "700" },
  resultIp: { color: theme.accent, fontSize: 13 },
  field: { gap: 6 },
  fieldLabel: { color: theme.textDim, fontSize: 13 },
  input: {
    backgroundColor: theme.bg,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: theme.text,
    fontSize: 16,
  },
  saveBtn: { backgroundColor: theme.accent, borderRadius: 12, paddingVertical: 14, alignItems: "center", marginTop: 4 },
  saveText: { color: "#fff", fontWeight: "800", fontSize: 16 },
  toggleBtn: { borderRadius: 12, paddingVertical: 14, alignItems: "center", borderWidth: 1 },
  toggleOn: { backgroundColor: "transparent", borderColor: theme.danger },
  toggleOff: { backgroundColor: "transparent", borderColor: theme.ok },
  toggleText: { color: theme.text, fontWeight: "700", fontSize: 15 },
  close: { color: theme.textDim, textAlign: "center", paddingVertical: 8 },
});
