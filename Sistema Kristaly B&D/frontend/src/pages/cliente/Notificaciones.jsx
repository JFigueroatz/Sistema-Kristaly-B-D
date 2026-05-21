import { useState, useEffect } from "react";
import { Bell, Calendar, Star, Gift, Info, CheckCheck } from "lucide-react";
import ClienteLayout from "../../components/ClienteLayout";
import api from "../../lib/api";

const TIPO_CONFIG = {
  CITA:      { icon: Calendar, color: "#685681", bg: "#f3f0f8", label: "Cita" },
  PUNTOS:    { icon: Star,     color: "#d97706", bg: "#fffbeb", label: "Puntos" },
  BENEFICIO: { icon: Gift,     color: "#059669", bg: "#ecfdf5", label: "Beneficio" },
  GENERAL:   { icon: Info,     color: "#2563eb", bg: "#eff6ff", label: "General" },
};

const s = {
  page: { minHeight: "100vh", backgroundColor: "#FCF9F8", fontFamily: "'Plus Jakarta Sans', sans-serif", padding: "32px 24px" },
  maxW: { maxWidth: "680px", margin: "0 auto" },
  header: { display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "28px" },
  title: { fontFamily: "'Playfair Display', serif", fontSize: "1.75rem", fontWeight: 700, color: "#1b1c1c" },
  badge: {
    display: "inline-flex", alignItems: "center", justifyContent: "center",
    backgroundColor: "#685681", color: "#fff", borderRadius: "999px",
    fontSize: "0.75rem", fontWeight: 700, padding: "2px 10px", marginLeft: "10px",
  },
  marcarBtn: {
    display: "flex", alignItems: "center", gap: "6px",
    padding: "8px 16px", borderRadius: "10px", border: "1.5px solid #e0d8e8",
    backgroundColor: "#fff", color: "#685681", fontWeight: 600,
    fontSize: "0.8rem", cursor: "pointer",
  },
  empty: { textAlign: "center", padding: "60px 0", color: "#7b757e" },
  emptyIcon: {
    width: "64px", height: "64px", borderRadius: "50%",
    background: "linear-gradient(135deg, #e8e0f0, #f4c4d8)",
    display: "flex", alignItems: "center", justifyContent: "center",
    margin: "0 auto 16px",
  },
  emptyTitle: { fontFamily: "'Playfair Display', serif", fontSize: "1.1rem", fontWeight: 700, color: "#1b1c1c", marginBottom: "6px" },
  card: (leida) => ({
    display: "flex", gap: "14px", alignItems: "flex-start",
    backgroundColor: leida ? "#fff" : "#faf8fd",
    borderRadius: "14px", padding: "16px 18px", marginBottom: "10px",
    border: `1.5px solid ${leida ? "#f0eded" : "#d8ceec"}`,
    cursor: "pointer", transition: "opacity 0.2s",
    boxShadow: leida ? "none" : "0 2px 10px rgba(104,86,129,0.07)",
  }),
  iconWrap: (bg) => ({
    width: "42px", height: "42px", borderRadius: "12px",
    backgroundColor: bg, display: "flex", alignItems: "center",
    justifyContent: "center", flexShrink: 0, marginTop: "2px",
  }),
  cardTitle: (leida) => ({
    fontWeight: leida ? 500 : 700, fontSize: "0.925rem",
    color: leida ? "#49454d" : "#1b1c1c", marginBottom: "3px",
  }),
  cardMsg: { fontSize: "0.83rem", color: "#7b757e", lineHeight: 1.45 },
  cardMeta: { display: "flex", alignItems: "center", gap: "8px", marginTop: "6px" },
  tipoBadge: (color, bg) => ({
    fontSize: "0.7rem", fontWeight: 700, color, backgroundColor: bg,
    borderRadius: "6px", padding: "2px 8px",
  }),
  fecha: { fontSize: "0.72rem", color: "#b0aab5" },
  unreadDot: {
    width: "8px", height: "8px", borderRadius: "50%",
    backgroundColor: "#685681", flexShrink: 0, marginTop: "6px",
  },
};

function formatFecha(date) {
  return new Date(date).toLocaleDateString("es-GT", {
    day: "2-digit", month: "short", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  });
}

export default function Notificaciones() {
  const [data, setData] = useState(null);

  const cargar = async () => {
    const { data: d } = await api.get("/cliente/notificaciones");
    setData(d);
  };

  useEffect(() => { cargar(); }, []);

  const marcarLeida = async (id) => {
    setData((prev) => ({
      ...prev,
      no_leidas: Math.max(0, prev.no_leidas - (prev.notificaciones.find(n => n.id === id)?.leida ? 0 : 1)),
      notificaciones: prev.notificaciones.map((n) => n.id === id ? { ...n, leida: true } : n),
    }));
    await api.put(`/cliente/notificaciones/${id}/leer`);
  };

  const marcarTodas = async () => {
    setData((prev) => ({
      no_leidas: 0,
      notificaciones: prev.notificaciones.map((n) => ({ ...n, leida: true })),
    }));
    await api.put("/cliente/notificaciones/leer-todas");
  };

  if (!data) return (
    <ClienteLayout>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "50vh" }}>
        <p style={{ color: "#7b757e" }}>Cargando...</p>
      </div>
    </ClienteLayout>
  );

  const { notificaciones, no_leidas } = data;

  return (
    <ClienteLayout>
      <div style={s.maxW}>
        <div style={s.header}>
          <div style={{ display: "flex", alignItems: "center" }}>
            <span style={s.title}>Notificaciones</span>
            {no_leidas > 0 && <span style={s.badge}>{no_leidas}</span>}
          </div>
          {no_leidas > 0 && (
            <button style={s.marcarBtn} onClick={marcarTodas}>
              <CheckCheck size={15} />
              Marcar todas como leídas
            </button>
          )}
        </div>

        {notificaciones.length === 0 ? (
          <div style={s.empty}>
            <div style={s.emptyIcon}><Bell size={28} color="#685681" /></div>
            <div style={s.emptyTitle}>Sin notificaciones</div>
            <p style={{ fontSize: "0.875rem" }}>Aquí aparecerán tus notificaciones sobre citas, puntos y más.</p>
          </div>
        ) : (
          notificaciones.map((n) => {
            const cfg = TIPO_CONFIG[n.tipo] ?? TIPO_CONFIG.GENERAL;
            const Icon = cfg.icon;
            return (
              <div key={n.id} style={s.card(n.leida)} onClick={() => !n.leida && marcarLeida(n.id)}>
                <div style={s.iconWrap(cfg.bg)}>
                  <Icon size={20} color={cfg.color} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={s.cardTitle(n.leida)}>{n.titulo}</div>
                  <div style={s.cardMsg}>{n.mensaje}</div>
                  <div style={s.cardMeta}>
                    <span style={s.tipoBadge(cfg.color, cfg.bg)}>{cfg.label}</span>
                    <span style={s.fecha}>{formatFecha(n.created_at)}</span>
                  </div>
                </div>
                {!n.leida && <div style={s.unreadDot} />}
              </div>
            );
          })
        )}
      </div>
    </ClienteLayout>
  );
}
