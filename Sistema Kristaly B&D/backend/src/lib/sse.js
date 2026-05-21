// Mapa de conexiones SSE activas: userId -> Set de objetos res
const clientes = new Map();

export function addSSEClient(userId, res) {
  if (!clientes.has(userId)) clientes.set(userId, new Set());
  clientes.get(userId).add(res);
}

export function removeSSEClient(userId, res) {
  if (!clientes.has(userId)) return;
  clientes.get(userId).delete(res);
  if (clientes.get(userId).size === 0) clientes.delete(userId);
}

export function pushToUser(userId, data) {
  const conns = clientes.get(Number(userId));
  if (!conns) return;
  const payload = `data: ${JSON.stringify(data)}\n\n`;
  conns.forEach((res) => res.write(payload));
}
