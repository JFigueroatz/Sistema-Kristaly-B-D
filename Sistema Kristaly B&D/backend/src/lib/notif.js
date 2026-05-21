import prisma from "./prisma.js";
import { pushToUser } from "./sse.js";

async function empujarConteo(clienta_id) {
  const no_leidas = await prisma.notificacion.count({
    where: { clienta_id: Number(clienta_id), leida: false },
  });
  pushToUser(clienta_id, { no_leidas });
}

export async function notificar(clienta_id, titulo, mensaje, tipo = "GENERAL") {
  const notif = await prisma.notificacion.create({
    data: { clienta_id: Number(clienta_id), titulo, mensaje, tipo },
  });
  empujarConteo(clienta_id).catch(() => {});
  return notif;
}

export async function notificarAdmins(titulo, mensaje, tipo = "GENERAL") {
  const admins = await prisma.usuario.findMany({ where: { rol: "ADMIN" } });
  if (!admins.length) return;
  await prisma.notificacion.createMany({
    data: admins.map((a) => ({ clienta_id: a.id, titulo, mensaje, tipo })),
  });
  admins.forEach((a) => empujarConteo(a.id).catch(() => {}));
}

export async function notificarTodasClientas(titulo, mensaje, tipo = "GENERAL") {
  const clientas = await prisma.usuario.findMany({ where: { rol: "CLIENTA", activo: true } });
  if (!clientas.length) return;
  await prisma.notificacion.createMany({
    data: clientas.map((c) => ({ clienta_id: c.id, titulo, mensaje, tipo })),
  });
  clientas.forEach((c) => empujarConteo(c.id).catch(() => {}));
}
