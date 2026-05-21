import prisma from "../lib/prisma.js";
import { notificar, notificarAdmins } from "../lib/notif.js";
import { getValor } from "./configuracion.controller.js";
import { fmtFecha } from "../lib/fechaUTC.js";

// ─── Bloques horarios ────────────────────────────────────────────────────────

export async function listarBloques(req, res) {
  const todos = req.query.todos === "true";
  const bloques = await prisma.bloqueHorario.findMany({
    where: todos ? undefined : { activo: true },
    orderBy: { hora_inicio: "asc" },
  });
  res.json(bloques);
}

export async function toggleBloque(req, res) {
  const { id } = req.params;
  const bloque = await prisma.bloqueHorario.findUnique({ where: { id: Number(id) } });
  if (!bloque) return res.status(404).json({ error: "Bloque no encontrado" });
  const actualizado = await prisma.bloqueHorario.update({
    where: { id: Number(id) },
    data: { activo: !bloque.activo },
  });
  res.json(actualizado);
}

// Bloques libres para una fecha específica
export async function disponibilidad(req, res) {
  const { fecha } = req.query;
  if (!fecha) return res.status(400).json({ error: "fecha es requerida (YYYY-MM-DD)" });

  const fechaDate = new Date(fecha);

  // Domingo siempre bloqueado
  if (fechaDate.getDay() === 0) return res.json([]);

  // Verificar días de atención configurados
  const diasRaw = await getValor("dias_atencion");
  const diasActivos = JSON.parse(diasRaw); // [Lun,Mar,Mié,Jue,Vie,Sáb]
  const idx = fechaDate.getDay() - 1; // getDay(): 1=Lun...6=Sáb
  if (!diasActivos[idx]) return res.json([]);

  const [bloques, citasDelDia, diaCerrado] = await Promise.all([
    prisma.bloqueHorario.findMany({ where: { activo: true }, orderBy: { hora_inicio: "asc" } }),
    prisma.cita.findMany({
      where: { fecha: fechaDate, estado: { not: "CANCELADA" } },
      select: { bloque_id: true },
    }),
    prisma.diaCerrado.findFirst({ where: { fecha: fechaDate } }),
  ]);

  if (diaCerrado) return res.json([]);

  const ocupados = new Set(citasDelDia.map((c) => c.bloque_id));
  res.json(bloques.map((b) => ({ ...b, disponible: !ocupados.has(b.id) })));
}

// ─── CRUD Citas (admin) ──────────────────────────────────────────────────────

export async function listarCitas(req, res) {
  const { fecha_inicio, fecha_fin } = req.query;

  const where = {};
  if (fecha_inicio && fecha_fin) {
    where.fecha = {
      gte: new Date(fecha_inicio),
      lte: new Date(fecha_fin),
    };
  }

  const citas = await prisma.cita.findMany({
    where,
    include: {
      clienta: { select: { id: true, nombre: true, email: true } },
      bloque:  { select: { id: true, nombre: true, hora_inicio: true, hora_fin: true } },
    },
    orderBy: [{ fecha: "asc" }, { bloque_id: "asc" }],
  });
  res.json(citas);
}

export async function crearCita(req, res) {
  const { clienta_id, bloque_id, fecha, notas } = req.body;
  if (!clienta_id || !bloque_id || !fecha)
    return res.status(400).json({ error: "clienta_id, bloque_id y fecha son requeridos" });

  try {
    const cita = await prisma.cita.create({
      data: {
        clienta_id: Number(clienta_id),
        bloque_id:  Number(bloque_id),
        fecha:      new Date(fecha),
        notas:      notas || null,
      },
      include: {
        clienta: { select: { id: true, nombre: true, email: true } },
        bloque:  { select: { id: true, nombre: true, hora_inicio: true, hora_fin: true } },
      },
    });
    res.status(201).json(cita);
  } catch (err) {
    if (err.code === "P2002")
      return res.status(409).json({ error: "Ese bloque ya está ocupado en esa fecha" });
    throw err;
  }
}

export async function actualizarEstadoCita(req, res) {
  const { id } = req.params;
  const { estado, notas } = req.body;

  const ESTADOS = ["PENDIENTE", "CONFIRMADA", "COMPLETADA", "CANCELADA"];
  if (estado && !ESTADOS.includes(estado))
    return res.status(400).json({ error: "Estado inválido" });

  const data = {};
  if (estado) data.estado = estado;
  if (notas !== undefined) data.notas = notas;

  const cita = await prisma.cita.update({
    where: { id: Number(id) },
    data,
    include: {
      clienta: { select: { id: true, nombre: true, email: true } },
      bloque:  { select: { id: true, nombre: true, hora_inicio: true, hora_fin: true } },
    },
  });

  if (estado) {
    const fecha = fmtFecha(cita.fecha);
    const hora = cita.bloque.nombre;
    const mensajesClienta = {
      CONFIRMADA: { titulo: "¡Tu cita está confirmada! 🎉", mensaje: `Tu cita del ${fecha} a las ${hora} ha sido confirmada. ¡Te esperamos!` },
      CANCELADA:  { titulo: "Cita cancelada", mensaje: `Tu cita del ${fecha} a las ${hora} ha sido cancelada.` },
      COMPLETADA: { titulo: "¡Gracias por visitarnos!", mensaje: `Esperamos que hayas disfrutado tu experiencia el ${fecha}. ¡Tus puntos fueron acreditados!` },
    };
    if (mensajesClienta[estado]) {
      await notificar(cita.clienta_id, mensajesClienta[estado].titulo, mensajesClienta[estado].mensaje, "CITA");
    }
  }

  res.json(cita);
}

export async function eliminarCita(req, res) {
  const { id } = req.params;
  try {
    await prisma.cita.delete({ where: { id: Number(id) } });
    res.json({ ok: true });
  } catch {
    res.status(400).json({ error: "No se puede eliminar la cita" });
  }
}

// ─── Citas de la clienta autenticada ────────────────────────────────────────

export async function misCitas(req, res) {
  const clienta_id = req.user.id;
  const citas = await prisma.cita.findMany({
    where: { clienta_id },
    include: {
      bloque: { select: { id: true, nombre: true, hora_inicio: true, hora_fin: true } },
    },
    orderBy: { fecha: "desc" },
  });
  res.json(citas);
}

export async function agendarCita(req, res) {
  const clienta_id = req.user.id;
  const { bloque_id, fecha, notas } = req.body;

  if (!bloque_id || !fecha)
    return res.status(400).json({ error: "bloque_id y fecha son requeridos" });

  const fechaDate = new Date(fecha);
  if (fechaDate.getDay() === 0)
    return res.status(400).json({ error: "No se trabaja los domingos." });

  const diasRaw2 = await getValor("dias_atencion");
  const diasActivos2 = JSON.parse(diasRaw2);
  if (!diasActivos2[fechaDate.getDay() - 1])
    return res.status(400).json({ error: "No hay atención ese día de la semana." });

  const diaCerrado = await prisma.diaCerrado.findFirst({ where: { fecha: fechaDate } });
  if (diaCerrado)
    return res.status(400).json({ error: `No hay atención ese día: ${diaCerrado.label}.` });

  try {
    const cita = await prisma.cita.create({
      data: {
        clienta_id,
        bloque_id: Number(bloque_id),
        fecha:     new Date(fecha),
        notas:     notas || null,
      },
      include: {
        bloque: { select: { id: true, nombre: true, hora_inicio: true, hora_fin: true } },
      },
    });
    const fechaFmt = fmtFecha(cita.fecha);
    const clientaNombre = req.user.nombre;
    await Promise.all([
      notificar(clienta_id, "Cita registrada", `Tu cita para el ${fechaFmt} a las ${cita.bloque.nombre} ha sido registrada. Pronto la confirmaremos.`, "CITA"),
      notificarAdmins("Nueva cita agendada", `${clientaNombre} agendó una cita para el ${fechaFmt} a las ${cita.bloque.nombre}.`, "CITA"),
    ]);

    res.status(201).json(cita);
  } catch (err) {
    if (err.code === "P2002")
      return res.status(409).json({ error: "Ese horario ya no está disponible. Elige otro." });
    throw err;
  }
}

export async function cancelarMiCita(req, res) {
  const clienta_id = req.user.id;
  const { id } = req.params;

  const cita = await prisma.cita.findUnique({ where: { id: Number(id) } });
  if (!cita) return res.status(404).json({ error: "Cita no encontrada" });
  if (cita.clienta_id !== clienta_id) return res.status(403).json({ error: "No autorizado" });
  if (cita.estado === "COMPLETADA")
    return res.status(400).json({ error: "No puedes cancelar una cita ya completada" });

  const actualizada = await prisma.cita.update({
    where: { id: Number(id) },
    data: { estado: "CANCELADA" },
    include: {
      bloque: { select: { nombre: true } },
      clienta: { select: { nombre: true } },
    },
  });

  const fecha = fmtFecha(actualizada.fecha);
  await notificarAdmins(
    "Cita cancelada por clienta",
    `${actualizada.clienta.nombre} canceló su cita del ${fecha} a las ${actualizada.bloque.nombre}.`,
    "CITA"
  );

  res.json(actualizada);
}
