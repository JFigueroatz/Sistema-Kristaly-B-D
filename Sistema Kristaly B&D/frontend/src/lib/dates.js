/**
 * Parses an ISO date string from the API without timezone conversion.
 * "2026-05-21T00:00:00.000Z" → local Date(2026, 4, 21) — always the correct calendar day.
 */
export function parseFechaISO(iso) {
  const [y, m, d] = (typeof iso === "string" ? iso : new Date(iso).toISOString())
    .split("T")[0].split("-").map(Number);
  return new Date(y, m - 1, d);
}

/**
 * Extracts "YYYY-MM" from an ISO date string without timezone conversion.
 */
export function isoYYYYMM(iso) {
  return (typeof iso === "string" ? iso : new Date(iso).toISOString()).split("T")[0].slice(0, 7);
}
