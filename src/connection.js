import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Hook de conexão WebSocket com o servidor do PC.
 * Gerencia estado, reconexão e envio/recebimento de mensagens JSON.
 *
 * @param {string} ip     IP do PC (ex.: "192.168.0.10")
 * @param {number} port   porta (ex.: 8787)
 * @param {string} token  token de pareamento
 * @param {boolean} enabled  se true, mantém a conexão aberta
 */
export function useConnection(ip, port, token, enabled) {
  const [status, setStatus] = useState("disconnected"); // disconnected | connecting | connected | error
  const [lastMessage, setLastMessage] = useState(null);
  const wsRef = useRef(null);
  const retryRef = useRef(null);
  const shouldRunRef = useRef(false);

  const connect = useCallback(() => {
    if (!ip || !port) return;
    clearTimeout(retryRef.current);

    setStatus("connecting");
    const url = `ws://${ip}:${port}/?token=${encodeURIComponent(token)}`;
    let ws;
    try {
      ws = new WebSocket(url);
    } catch {
      setStatus("error");
      return;
    }
    wsRef.current = ws;

    ws.onopen = () => setStatus("connected");

    ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data);
        setLastMessage(msg);
        if (msg.type === "auth_error") setStatus("error");
      } catch {
        // ignora mensagens não-JSON
      }
    };

    ws.onerror = () => setStatus("error");

    ws.onclose = () => {
      setStatus("disconnected");
      // Tenta reconectar enquanto o usuário quiser ficar conectado.
      if (shouldRunRef.current) {
        retryRef.current = setTimeout(connect, 1500);
      }
    };
  }, [ip, port, token]);

  useEffect(() => {
    shouldRunRef.current = enabled;
    if (enabled) {
      connect();
    } else {
      clearTimeout(retryRef.current);
      wsRef.current?.close();
    }
    return () => {
      shouldRunRef.current = false;
      clearTimeout(retryRef.current);
      wsRef.current?.close();
    };
  }, [enabled, connect]);

  /** Envia um comando JSON ao servidor (silencioso se não conectado). */
  const send = useCallback((obj) => {
    const ws = wsRef.current;
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(obj));
      return true;
    }
    return false;
  }, []);

  return { status, lastMessage, send };
}
