import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

async function main() {
  const admin = await prisma.usuario.upsert({
    where: { email: "admin@kristaly.com" },
    update: {},
    create: {
      nombre: "Kristaly Admin",
      email: "admin@kristaly.com",
      password: await bcrypt.hash("admin123", 10),
      rol: "ADMIN",
      telefono: "5555-0000",
    },
  });

  const bloquesData = [
    { nombre: "8:00 - 10:00", hora_inicio: "08:00", hora_fin: "10:00" },
    { nombre: "10:00 - 12:00", hora_inicio: "10:00", hora_fin: "12:00" },
    { nombre: "12:00 - 14:00", hora_inicio: "12:00", hora_fin: "14:00" },
    { nombre: "14:00 - 16:00", hora_inicio: "14:00", hora_fin: "16:00" },
    { nombre: "16:00 - 18:00", hora_inicio: "16:00", hora_fin: "18:00" },
  ];

  for (const bloque of bloquesData) {
    await prisma.bloqueHorario.upsert({
      where: { id: bloquesData.indexOf(bloque) + 1 },
      update: {},
      create: bloque,
    });
  }

  const serviciosData = [
    { nombre: "Manicure clásica", descripcion: "Limpieza y esmaltado de uñas de manos", precio: 75, duracion_minutos: 45 },
    { nombre: "Pedicure clásica", descripcion: "Limpieza y esmaltado de uñas de pies", precio: 90, duracion_minutos: 60 },
    { nombre: "Uñas acrílicas", descripcion: "Extensión de uñas con acrílico", precio: 250, duracion_minutos: 90 },
    { nombre: "Uñas de gel", descripcion: "Esmaltado semipermanente en gel", precio: 175, duracion_minutos: 75 },
    { nombre: "Nail art", descripcion: "Decoración artística de uñas", precio: 50, duracion_minutos: 30 },
    { nombre: "Spa de manos", descripcion: "Exfoliación, hidratación y masaje de manos", precio: 120, duracion_minutos: 60 },
  ];

  for (const s of serviciosData) {
    await prisma.servicio.upsert({
      where: { id: serviciosData.indexOf(s) + 1 },
      update: {},
      create: s,
    });
  }

  const beneficiosData = [
    { nombre: "10% de descuento", descripcion: "Descuento en tu próxima visita", puntos_requeridos: 50 },
    { nombre: "Nail art gratis", descripcion: "Un nail art sin costo adicional", puntos_requeridos: 100 },
    { nombre: "Spa de manos gratis", descripcion: "Spa de manos completamente gratis", puntos_requeridos: 150 },
    { nombre: "Manicure gratis", descripcion: "Una manicure clásica sin costo", puntos_requeridos: 200 },
  ];

  for (const b of beneficiosData) {
    await prisma.beneficio.upsert({
      where: { id: beneficiosData.indexOf(b) + 1 },
      update: {},
      create: b,
    });
  }

  const andrea = await prisma.usuario.upsert({
    where: { email: "andrea@kristaly.com" },
    update: {},
    create: {
      nombre: "Andrea López",
      email: "andrea@kristaly.com",
      password: await bcrypt.hash("andrea123", 10),
      rol: "CLIENTA",
      telefono: "5555-1234",
      puntos: 120,
    },
  });

  const yaHayNoti = await prisma.notificacion.count({ where: { clienta_id: andrea.id } });
  if (yaHayNoti === 0) {
    await prisma.notificacion.createMany({
      data: [
        { clienta_id: andrea.id, titulo: "¡Bienvenida a Kristaly B&D!", mensaje: "Gracias por unirte. Agenda tu primera cita y empieza a acumular puntos.", tipo: "GENERAL" },
        { clienta_id: andrea.id, titulo: "Cita confirmada", mensaje: "Tu cita del miércoles 14 de mayo a las 10:00 - 12:00 ha sido confirmada.", tipo: "CITA" },
        { clienta_id: andrea.id, titulo: "¡Ganaste 25 puntos!", mensaje: "Por tu visita del 10 de mayo acumulaste 25 puntos. Tienes 120 puntos en total.", tipo: "PUNTOS", leida: true },
        { clienta_id: andrea.id, titulo: "Nuevo beneficio disponible", mensaje: "Ya puedes canjear 'Nail art gratis' con tus puntos actuales.", tipo: "BENEFICIO", leida: true },
      ],
    });
  }

  console.log("Seed completado:");
  console.log("  Admin:", admin.email);
  console.log("  Clienta:", andrea.email);
  console.log("  5 bloques horarios");
  console.log("  6 servicios");
  console.log("  4 beneficios");
  console.log("  Notificaciones de prueba para Andrea");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
