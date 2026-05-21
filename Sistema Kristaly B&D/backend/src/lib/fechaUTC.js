// Formatea una fecha de DB (UTC midnight) usando partes UTC para evitar desfase de zona horaria
export function fmtFecha(iso, opts = { weekday: "long", day: "numeric", month: "long" }) {
  const [y, m, d] = (iso instanceof Date ? iso.toISOString() : String(iso)).split("T")[0].split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("es-GT", opts);
}
