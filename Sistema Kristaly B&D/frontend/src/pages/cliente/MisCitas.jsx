import { useState, useEffect } from "react";
import { Plus, X, Clock } from "lucide-react";
import { useNavigate } from "react-router-dom";
import ClienteLayout from "../../components/ClienteLayout";
import { useToast } from "../../context/ToastContext";
import { parseFechaISO } from "../../lib/dates";
import api from "../../lib/api";

const TABS = ["Próximas", "Pasadas", "Canceladas"];

const ESTADO_BADGE = {
  CONFIRMADA: { bg: "#dcfce7", color: "#16a34a", label: "Confirmada" },
  PENDIENTE:  { bg: "#fff7ed", color: "#ea580c", label: "Pendiente"  },
  COMPLETADA: { bg: "#f3f0f8", color: "#685681", label: "Completada" },
  CANCELADA:  { bg: "#f0eded", color: "#49454d", label: "Cancelada"  },
};

const MES = ["ENE","FEB","MAR","ABR","MAY","JUN","JUL","AGO","SEP","OCT","NOV","DIC"];

const s = {
  title: { fontFamily: "'Playfair Display', serif", fontSize: "2rem", fontWeight: 700, color: "#1b1c1c", marginBottom: "4px" },
  sub: { color: "#7b757e", fontSize: "0.875rem", marginBottom: "28px" },
  tabs: { display: "flex", gap: "0", borderBottom: "2px solid #f0eded", marginBottom: "28px" },
  tab: (active) => ({
    padding: "10px 24px", border: "none", background: "none", cursor: "pointer",
    fontSize: "0.9rem", fontWeight: active ? 700 : 500,
    color: active ? "#685681" : "#7b757e",
    borderBottom: active ? "2px solid #685681" : "2px solid transparent",
    marginBottom: "-2px", transition: "all 0.15s",
  }),
  grid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: "16px" },
  card: (estado) => ({
    backgroundColor: "#fff", borderRadius: "16px", padding: "20px",
    boxShadow: "0 2px 12px rgba(0,0,0,0.06)",
    border: "1.5px solid #f0eded", position: "relative",
  }),
  dateBadge: (estado) => ({
    display: "inline-flex", flexDirection: "column", alignItems: "center",
    backgroundColor: estado === "CANCELADA" ? "#f0eded" : "#f3f0f8",
    borderRadius: "10px", padding: "6px 12px", marginBottom: "12px",
    minWidth: "52px",
  }),
  dateDay: (estado) => ({ fontFamily: "'Playfair Display', serif", fontSize: "1.5rem", fontWeight: 700, color: estado === "CANCELADA" ? "#7b757e" : "#685681", lineHeight: 1 }),
  dateMes: (estado) => ({ fontSize: "0.65rem", fontWeight: 700, color: estado === "CANCELADA" ? "#7b757e" : "#B8A4D4", letterSpacing: "0.1em", textTransform: "uppercase", marginTop: "2px" }),
  servicioNombre: { fontFamily: "'Playfair Display', serif", fontSize: "1.05rem", fontWeight: 700, color: "#1b1c1c", marginBottom: "6px" },
  horario: { display: "flex", alignItems: "center", gap: "5px", fontSize: "0.82rem", color: "#7b757e", marginBottom: "10px" },
  estadoBadge: (estado) => ({
    display: "inline-block", padding: "3px 10px", borderRadius: "20px",
    fontSize: "0.75rem", fontWeight: 700,
    backgroundColor: ESTADO_BADGE[estado]?.bg, color: ESTADO_BADGE[estado]?.color,
    marginBottom: "14px",
  }),
  cardBtns: { display: "flex", gap: "8px", borderTop: "1px solid #f8f6fa", paddingTop: "12px", marginTop: "4px" },
  reagendarBtn: { flex: 1, padding: "8px", borderRadius: "8px", border: "1.5px solid #e0d8e8", background: "none", color: "#685681", fontWeight: 600, fontSize: "0.8rem", cursor: "pointer" },
  cancelarBtn: { display: "flex", alignItems: "center", justifyContent: "center", padding: "8px 12px", borderRadius: "8px", border: "1.5px solid #fca5a5", background: "none", color: "#dc2626", cursor: "pointer" },
  nuevaCard: {
    backgroundColor: "#faf8fc", borderRadius: "16px", padding: "20px",
    border: "2px dashed #e0d8e8", display: "flex", flexDirection: "column",
    alignItems: "center", justifyContent: "center", gap: "8px",
    cursor: "pointer", minHeight: "160px", transition: "all 0.15s",
  },
  nuevaIcon: { width: "40px", height: "40px", borderRadius: "50%", backgroundColor: "#f3f0f8", display: "flex", alignItems: "center", justifyContent: "center" },
  nuevaLabel: { fontWeight: 600, fontSize: "0.9rem", color: "#685681" },
  empty: { textAlign: "center", padding: "60px 20px", color: "#7b757e", fontSize: "0.9rem" },
  overlay: { position: "fixed", inset: 0, backgroundColor: "rgba(0,0,0,0.4)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 200 },
  confirmModal: { backgroundColor: "#fff", borderRadius: "20px", padding: "36px", width: "100%", maxWidth: "360px", boxShadow: "0 20px 60px rgba(0,0,0,0.15)", textAlign: "center" },
  confirmIcon: { width: "56px", height: "56px", borderRadius: "50%", backgroundColor: "#fee2e2", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" },
  confirmTitle: { fontFamily: "'Playfair Display', serif", fontSize: "1.2rem", fontWeight: 700, color: "#1b1c1c", marginBottom: "8px" },
  confirmText: { color: "#7b757e", fontSize: "0.875rem", marginBottom: "24px" },
  modalBtns: { display: "flex", gap: "10px" },
  dangerBtn: { flex: 1, padding: "12px", borderRadius: "10px", border: "none", backgroundColor: "#dc2626", color: "#fff", fontWeight: 600, cursor: "pointer" },
  cancelBtn: { flex: 1, padding: "12px", borderRadius: "10px", border: "1.5px solid #e0d8e8", backgroundColor: "#fff", color: "#49454d", fontWeight: 600, cursor: "pointer" },
};

export default function MisCitas() {
  const navigate = useNavigate();
  const [citas, setCitas]         = useState([]);
  const [tab, setTab]             = useState("Próximas");
  const [cancelando, setCancelando] = useState(null);
  const [loading, setLoading]     = useState(false);
  const toast = useToast();

  const cargar = async () => {
    const { data } = await api.get("/cliente/citas");
    setCitas(data);
  };

  useEffect(() => { cargar(); }, []);

  const hoy = new Date(); hoy.setHours(0, 0, 0, 0);

  const filtradas = citas.filter(c => {
    const fecha = parseFechaISO(c.fecha);
    if (tab === "Próximas")   return c.estado !== "CANCELADA" && fecha >= hoy;
    if (tab === "Pasadas")    return c.estado === "COMPLETADA" || (c.estado !== "CANCELADA" && fecha < hoy);
    if (tab === "Canceladas") return c.estado === "CANCELADA";
    return true;
  });

  const cancelar = async () => {
    if (!cancelando) return;
    setLoading(true);
    try {
      await api.put(`/cliente/citas/${cancelando.id}/cancelar`);
      setCancelando(null);
      cargar();
    } catch (err) {
      toast.show(err.response?.data?.error || "Error al cancelar");
      setCancelando(null);
    } finally { setLoading(false); }
  };

  const parseFecha = (iso) => {
    const [, m, d] = (typeof iso === "string" ? iso : new Date(iso).toISOString()).split("T")[0].split("-");
    return { dia: Number(d), mes: MES[Number(m) - 1] };
  };

  return (
    <ClienteLayout>
      <div style={s.title}>Mis citas</div>
      <p style={s.sub}>Gestiona tus momentos de cuidado personal.</p>

      <div style={s.tabs}>
        {TABS.map(t => (
          <button key={t} style={s.tab(tab === t)} onClick={() => setTab(t)}>{t}</button>
        ))}
      </div>

      <div style={s.grid}>
        {filtradas.map(c => {
          const { dia, mes } = parseFecha(c.fecha);
          const notas = c.notas || c.bloque?.nombre || "";
          const puedeCancel = c.estado !== "COMPLETADA" && c.estado !== "CANCELADA";
          return (
            <div key={c.id} style={s.card(c.estado)}>
              <div style={s.dateBadge(c.estado)}>
                <span style={s.dateDay(c.estado)}>{dia}</span>
                <span style={s.dateMes(c.estado)}>{mes}</span>
              </div>
              <div style={s.servicioNombre}>{notas}</div>
              <div style={s.horario}>
                <Clock size={13} />
                {c.bloque?.nombre}
              </div>
              <div><span style={s.estadoBadge(c.estado)}>{ESTADO_BADGE[c.estado]?.label}</span></div>
              {puedeCancel && (
                <div style={s.cardBtns}>
                  <button style={s.reagendarBtn} onClick={() => navigate("/cliente/agendar")}>Reagendar</button>
                  <button style={s.cancelarBtn} onClick={() => setCancelando(c)}><X size={15} /></button>
                </div>
              )}
            </div>
          );
        })}

        {tab === "Próximas" && (
          <div style={s.nuevaCard} onClick={() => navigate("/cliente/agendar")}>
            <div style={s.nuevaIcon}><Plus size={20} color="#685681" /></div>
            <div style={s.nuevaLabel}>Nueva Cita</div>
          </div>
        )}

        {filtradas.length === 0 && tab !== "Próximas" && (
          <div style={{ ...s.empty, gridColumn: "1 / -1" }}>
            No hay citas {tab.toLowerCase()} por el momento.
          </div>
        )}
      </div>

      {cancelando && (
        <div style={s.overlay} onClick={() => setCancelando(null)}>
          <div style={s.confirmModal} onClick={e => e.stopPropagation()}>
            <div style={s.confirmIcon}><X size={24} color="#dc2626" /></div>
            <div style={s.confirmTitle}>¿Cancelar cita?</div>
            <p style={s.confirmText}>
              Tu cita del <strong>{parseFecha(cancelando.fecha).dia} {parseFecha(cancelando.fecha).mes}</strong> — {cancelando.bloque.nombre} será cancelada.
            </p>
            <div style={s.modalBtns}>
              <button style={s.cancelBtn} onClick={() => setCancelando(null)}>No, mantener</button>
              <button style={s.dangerBtn} onClick={cancelar} disabled={loading}>
                {loading ? "Cancelando..." : "Sí, cancelar"}
              </button>
            </div>
          </div>
        </div>
      )}
    </ClienteLayout>
  );
}
