import * as Network from "expo-network";

/**
 * Varre a sub-rede local procurando servidores nicc2.
 * Funciona dentro do Expo Go (usa apenas fetch HTTP, sem módulos nativos de mDNS).
 *
 * @param {number} port        porta a testar (ex.: 8787)
 * @param {object} opts
 * @param {number} opts.timeout    timeout por host em ms (padrão 800)
 * @param {function} opts.onProgress  callback (feitos, total)
 * @returns {Promise<Array<{ip, port, name}>>}
 */
export async function discoverServers(port, { timeout = 800, onProgress } = {}) {
  let myIp;
  try {
    myIp = await Network.getIpAddressAsync();
  } catch {
    return [];
  }
  if (!myIp || !myIp.includes(".") || myIp === "0.0.0.0") return [];

  // Deriva o prefixo /24 da rede: 192.168.0.42 -> 192.168.0.
  const base = myIp.split(".").slice(0, 3).join(".");
  const hosts = [];
  for (let i = 1; i <= 254; i++) hosts.push(`${base}.${i}`);

  const found = [];
  const seen = new Set();
  const BATCH = 24; // limita conexões simultâneas
  let done = 0;

  for (let i = 0; i < hosts.length; i += BATCH) {
    const slice = hosts.slice(i, i + BATCH);
    await Promise.all(
      slice.map(async (host) => {
        const server = await probe(host, port, timeout);
        done += 1;
        onProgress?.(done, hosts.length);
        if (server && !seen.has(server.ip)) {
          seen.add(server.ip);
          found.push(server);
        }
      })
    );
  }
  return found;
}

/** Testa um único host: GET http://host:port/info e valida que é um nicc2-server. */
async function probe(host, port, timeout) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  try {
    const res = await fetch(`http://${host}:${port}/info`, { signal: controller.signal });
    if (!res.ok) return null;
    const data = await res.json();
    if (data && data.app === "nicc2-server") {
      return { ip: host, port, name: data.name || host };
    }
    return null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
