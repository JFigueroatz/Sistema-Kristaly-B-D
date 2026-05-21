import prisma from "../lib/prisma.js";
import { getValor } from "./configuracion.controller.js";
import { notificar, notificarAdmins } from "../lib/notif.js";

export async function misPuntos(req, res) {
  const clienta_id = req.user.id;

  const [clienta, visitas, beneficios, canjes] = await Promise.all([
    prisma.usuario.findUnique({
      where: { id: clienta_id },
      select: { id: true, nombre: true, puntos: true },
    }),
    prisma.visita.findMany({
      where: { clienta_id },
      include: {
        detalles_visita: { include: { servicio: { select: { nombre: true } } } },
      },
      orderBy: { fecha: "desc" },
      take: 10,
    }),
    prisma.beneficio.findMany({
      where: { activo: true },
      orderBy: { puntos_requeridos: "asc" },
    }),
    prisma.canje.findMany({
      where: { clienta_id, estado: "PENDIENTE" },
      include: { beneficio: { select: { nombre: true } } },
    }),
  ]);

  res.json({ clienta, visitas, beneficios, canjes });
}

export async function canjearBeneficio(req, res) {
  const clienta_id = req.user.id;
  const { beneficio_id } = req.body;

  if (!beneficio_id)
    return res.status(400).json({ error: "beneficio_id es requerido" });

  const [clienta, beneficio] = await Promise.all([
    prisma.usuario.findUnique({ where: { id: clienta_id } }),
    prisma.beneficio.findUnique({ where: { id: Number(beneficio_id) } }),
  ]);

  if (!beneficio || !beneficio.activo)
    return res.status(404).json({ error: "Beneficio no disponible" });
  if (clienta.puntos < beneficio.puntos_requeridos)
    return res.status(400).json({ error: `Puntos insuficientes. Necesitas ${beneficio.puntos_requeridos} pts` });

  const vigenciaDias = Number(await getValor("vigencia_canjes_dias"));
  const expiracion = new Date();
  expiracion.setDate(expiracion.getDate() + vigenciaDias);

  const { randomBytes } = await import("crypto");
  const codigo = randomBytes(4).toString("hex").toUpperCase();

  const canje = await prisma.$transaction(async (tx) => {
    const c = await tx.canje.create({
      data: { clienta_id, beneficio_id: Number(beneficio_id), codigo, fecha_expiracion: expiracion },
      include: { beneficio: { select: { nombre: true, puntos_requeridos: true } } },
    });
    await tx.usuario.update({
      where: { id: clienta_id },
      data: { puntos: { decrement: beneficio.puntos_requeridos } },
    });
    return c;
  });

  await Promise.all([
    notificar(clienta_id, "¡Canje realizado!", `Canjeaste "${beneficio.nombre}" con el código ${canje.codigo}. Válido por 30 días.`, "BENEFICIO"),
    notificarAdmins("Nuevo canje de clienta", `${clienta.nombre} canjeó "${beneficio.nombre}" (código: ${canje.codigo}).`, "BENEFICIO"),
  ]);

  res.status(201).json(canje);
}
