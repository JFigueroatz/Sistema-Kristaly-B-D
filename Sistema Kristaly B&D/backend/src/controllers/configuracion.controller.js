import prisma from "../lib/prisma.js";

const DEFAULTS = {
  dias_atencion:       JSON.stringify([true, true, true, true, true, true]), // Lun–Sáb
  quetzales_por_punto: "10",
  vigencia_canjes_dias:"60",
  caducidad_puntos:    "true",
};

async function leerConfig() {
  const registros = await prisma.configuracion.findMany();
  const config = { ...DEFAULTS };
  for (const r of registros) config[r.clave] = r.valor;
  return config;
}

export async function getConfiguracion(req, res) {
  const raw = await leerConfig();
  res.json({
    dias_atencion:        JSON.parse(raw.dias_atencion),
    quetzales_por_punto:  Number(raw.quetzales_por_punto),
    vigencia_canjes_dias: raw.vigencia_canjes_dias,
    caducidad_puntos:     raw.caducidad_puntos === "true",
  });
}

export async function updateConfiguracion(req, res) {
  const updates = req.body;
  for (const [clave, valor] of Object.entries(updates)) {
    const valorStr = typeof valor === "object" ? JSON.stringify(valor) : String(valor);
    await prisma.configuracion.upsert({
      where:  { clave },
      update: { valor: valorStr },
      create: { clave, valor: valorStr },
    });
  }
  res.json({ ok: true });
}

// Helper para usar en otros controllers
export async function getValor(clave) {
  const reg = await prisma.configuracion.findUnique({ where: { clave } });
  return reg ? reg.valor : DEFAULTS[clave];
}
