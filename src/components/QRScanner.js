import { CameraView, useCameraPermissions } from "expo-camera";
import React, { useRef } from "react";
import { Modal, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { theme } from "../theme";

/**
 * Modal que abre a câmera e lê o QR de pareamento gerado pelo servidor.
 * O QR contém JSON: { ip, port, token }.
 *
 * @param {boolean} visible
 * @param {function} onClose
 * @param {function} onScanned  recebe { ip, port, token }
 */
export function QRScanner({ visible, onClose, onScanned }) {
  const [permission, requestPermission] = useCameraPermissions();
  // Trava para não processar o mesmo QR várias vezes (resetada ao reabrir o modal).
  const handled = useRef(false);

  const onBarcode = ({ data }) => {
    if (handled.current) return;
    try {
      const parsed = JSON.parse(data);
      if (parsed && parsed.ip && parsed.port) {
        handled.current = true;
        onScanned({
          ip: String(parsed.ip),
          port: String(parsed.port),
          token: parsed.token != null ? String(parsed.token) : "",
        });
        onClose();
      }
    } catch {
      // QR não é do nicc2; ignora e segue lendo.
    }
  };

  const close = () => {
    handled.current = false;
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={close} onShow={() => (handled.current = false)}>
      <View style={styles.root}>
        {!permission ? (
          <Centered text="Verificando permissão da câmera..." />
        ) : !permission.granted ? (
          <View style={styles.center}>
            <Text style={styles.msg}>Precisamos de acesso à câmera para ler o QR code.</Text>
            <TouchableOpacity style={styles.btn} onPress={requestPermission}>
              <Text style={styles.btnText}>Permitir câmera</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <CameraView
            style={StyleSheet.absoluteFill}
            facing="back"
            barcodeScannerSettings={{ barcodeTypes: ["qr"] }}
            onBarcodeScanned={onBarcode}
          />
        )}

        {/* Moldura de mira e instrução */}
        {permission?.granted && (
          <View style={styles.overlay} pointerEvents="none">
            <View style={styles.frame} />
            <Text style={styles.hint}>Aponte para o QR code mostrado no PC</Text>
          </View>
        )}

        <TouchableOpacity style={styles.cancel} onPress={close}>
          <Text style={styles.cancelText}>Cancelar</Text>
        </TouchableOpacity>
      </View>
    </Modal>
  );
}

function Centered({ text }) {
  return (
    <View style={styles.center}>
      <Text style={styles.msg}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#000" },
  center: { flex: 1, alignItems: "center", justifyContent: "center", padding: 30, gap: 16 },
  msg: { color: "#fff", fontSize: 16, textAlign: "center" },
  overlay: { ...StyleSheet.absoluteFillObject, alignItems: "center", justifyContent: "center" },
  frame: {
    width: 240,
    height: 240,
    borderWidth: 3,
    borderColor: theme.accent,
    borderRadius: 20,
    backgroundColor: "transparent",
  },
  hint: {
    color: "#fff",
    marginTop: 24,
    fontSize: 15,
    backgroundColor: "rgba(0,0,0,0.5)",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },
  btn: { backgroundColor: theme.accent, paddingHorizontal: 24, paddingVertical: 14, borderRadius: 12 },
  btnText: { color: "#fff", fontWeight: "700", fontSize: 16 },
  cancel: {
    position: "absolute",
    bottom: 40,
    alignSelf: "center",
    backgroundColor: "rgba(0,0,0,0.6)",
    paddingHorizontal: 30,
    paddingVertical: 14,
    borderRadius: 30,
  },
  cancelText: { color: "#fff", fontWeight: "700", fontSize: 16 },
});
