import { useState, useEffect } from "react";
import { Star, Gift, Clock } from "lucide-react";
import ClienteLayout from "../../components/ClienteLayout";
import { useToast } from "../../context/ToastContext";
import api from "../../lib/api";
import { parseFechaISO } from "../../lib/dates";

const s = {
  page: { minHeight: "100vh", backgroundColor: "#FCF9F8", fontFamily: "'Plus Jakarta Sans', sans-serif", padding: "32px 24px" },
  maxW: { maxWidth: "720px", margin: "0 auto" },
  greeting: { fontFamily: "'Playfair Display', serif", fontSize: "1.75rem", fontWeight: 700, color: "#1b1c1c", marginBottom: "4px" },
  sub: { color: "#7b757e", fontSize: "0.875rem", marginBottom: "28px" },
  heroCard: {
    background: "linear-gradient(135deg, #685681, #B8A4D4)",
    borderRadius: "20px", padding: "32px", color: "#fff",
    marginBottom: "28px", position: "relative", overflow: "hidden",
  },
  heroLabel: { fontSize: "0.85rem", fontWeight: 500, opacity: 0.85, marginBottom: "8px" },
  heroPoints: { fontFamily: "'Playfair Display', serif", fontSize: "3.5rem", fontWeight: 700, lineHeight: 1 },
  heroPtLabel: { fontSize: "1rem", opacity: 0.85, marginTop: "4px" },
  heroBg: { position: "absolute", right: "-20px", top: "-20px", opacity: 0.08, fontSize: "10rem", userSelect: "none" },
  sectionTitle: { fontFamily: "'Playfair Display', serif", fontSize: "1.25rem", fontWeight: 700, color: "#1b1c1c", marginBottom: "16px", marginTop: "32px" },
  beneficioCard: (canCanjear) => ({
    backgroundColor: "#fff", borderRadius: "14px", padding: "20px",
    boxShadow: "0 2px 12px rgba(0,0,0,0.06)", marginBottom: "12px",
    display: "flex", alignItems: "center", justifyContent: "space-between",
    opacity: canCanjear ? 1 : 0.65,
    border: `1.5px solid ${canCanjear ? "#B8A4D4" : "#f0eded"}`,
  }),
  beneficioInfo: { display: "flex", alignItems: "center", gap: "14px" },
  beneficioIconWrap: (canCanjear) => ({
    width: "44px", height: "44px", borderRadius: "12px",
    backgroundColor: canCanjear ? "#f3f0f8" : "#f8f6fa",
    display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
  }),
  beneficioNombre: { fontWeight: 700, fontSize: "0.95rem", color: "#1b1c1c" },
  beneficioDesc: { fontSize: "0.8rem", color: "#7b757e", marginTop: "2px" },
  puntosReq: (canCanjear) => ({
    display: "flex", alignItems: "center", gap: "4px",
    fontSize: "0.8rem", fontWeight: 700,
    color: canCanjear ? "#685681" : "#7b757e", marginTop: "3px",
  }),
  canjearBtn: (canCanjear) => ({
    padding: "8px 18px", borderRadius: "10px", border: "none",
    background: canCanjear ? "linear-gradient(to right, #B8A4D4, #F4C4D8)" : "#f0eded",
    color: canCanjear ? "#fff" : "#7b757e",
    fontWeight: 600, fontSize: "0.8rem",
    cursor: canCanjear ? "pointer" : "default", whiteSpace: "nowrap", flexShrink: 0,
  }),
  canjeCard: {
    backgroundColor: "#f9f7fc", borderRadius: "12px", padding: "16px 20px",
    marginBottom: "10px", display: "flex", alignItems: "center",
    justifyContent: "space-between", border: "1.5px solid #e8e0f0",
  },
  canjeNombre: { fontWeight: 600, fontSize: "0.9rem", color: "#1b1c1c" },
  canjeExpira: { fontSize: "0.75rem", color: "#7b757e", marginTop: "2px", display: "flex", alignItems: "center", gap: "4px" },
  codigoBadge: {
    fontFamily: "monospace", fontSize: "1.1rem", fontWeight: 700,
    color: "#685681", backgroundColor: "#ede9f5",
    padding: "4px 14px", borderRadius: "8px", letterSpacing: "0.1em",
  },
  visitaRow: {
    backgroundColor: "#fff", borderRadius: "12px", padding: "14px 18px",
    marginBottom: "8px", display: "flex", alignItems: "center",
    justifyContent: "space-between", boxShadow: "0 1px 6px rgba(0,0,0,0.05)",
  },
  visitaFecha: { fontSize: "0.78rem", color: "#7b757e", marginBottom: "2px" },
  visitaServicios: { fontSize: "0.875rem", color: "#1b1c1c", fontWeight: 500 },
  visitaPuntos: { display: "flex", alignItems: "center", gap: "4px", fontWeight: 700, color: "#685681", fontSize: "0.9rem", flexShrink: 0 },
  overlay: { position: "fixed", inset: 0, backgroundColor: "rgba(0,0,0,0.4)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 200 },
  modal: { backgroundColor: "#fff", borderRadius: "20px", padding: "36px", width: "100%", maxWidth: "380px", boxShadow: "0 20px 60px rgba(0,0,0,0.15)", textAlign: "center" },
  modalIcon: { width: "60px", height: "60px", borderRadius: "50%", background: "linear-gradient(135deg, #B8A4D4, #F4C4D8)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" },
  modalTitle: { fontFamily: "'Playfair Display', serif", fontSize: "1.25rem", fontWeight: 700, color: "#1b1c1c", marginBottom: "8px" },
  modalText: { color: "#7b757e", fontSize: "0.875rem", marginBottom: "24px" },
  modalBtns: { display: "flex", gap: "10px" },
  confirmBtn: { flex: 1, padding: "12px", borderRadius: "10px", border: "none", background: "linear-gradient(to right, #B8A4D4, #F4C4D8)", color: "#fff", fontWeight: 600, cursor: "pointer" },
  cancelBtn: { flex: 1, padding: "12px", borderRadius: "10px", border: "1.5px solid #e0d8e8", backgroundColor: "#fff", color: "#49454d", fontWeight: 600, cursor: "pointer" },
  successCard: { backgroundColor: "#f0fdf4", border: "1.5px solid #86efac", borderRadius: "14px", padding: "20px", marginBottom: "20px", textAlign: "center" },
  successTitle: { fontWeight: 700, color: "#16a34a", fontSize: "0.95rem", marginBottom: "6px" },
  successCodigo: { fontFamily: "monospace", fontSize: "1.75rem", fontWeight: 700, color: "#685681", letterSpacing: "0.15em", margin: "8px 0" },
  successSub: { fontSize: "0.8rem", color: "#7b757e" },
};

export default function Puntos() {
  const [data, setData] = useState(null);
  const [canjeando, setCanjeando] = useState(null);
  const [canjeExitoso, setCanjeExitoso] = useState(null);
  const [loading, setLoading] = useState(false);
  const toast = useToast();

  const cargar = async () => {
    const { data: d } = await api.get("/cliente/puntos");
    setData(d);
  };

  useEffect(() => { cargar(); }, []);

  const confirmarCanje = async () => {
    if (!canjeando) return;
    setLoading(true);
    try {
      const { data: canje } = await api.post("/cliente/canjes", { beneficio_id: canjeando.id });
      setCanjeExitoso(canje);
      setCanjeando(null);
      cargar();
    } catch (err) {
      toast.show(err.response?.data?.error || "Error al canjear");
      setCanjeando(null);
    } finally {
      setLoading(false);
    }
  };

  if (!data) return (
    <ClienteLayout>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "50vh" }}>
        <p style={{ color: "#7b757e" }}>Cargando...</p>
      </div>
    </ClienteLayout>
  );

  const { clienta, visitas, beneficios, canjes } = data;
  const puntosActuales = clienta?.puntos ?? 0;

  return (
    <ClienteLayout>
      <div style={s.maxW}>
        <div style={s.greeting}>Mis Puntos</div>
        <p style={s.sub}>Acumula puntos en cada visita y canjéalos por beneficios exclusivos.</p>

        {/* Notificación de canje exitoso */}
        {canjeExitoso && (
          <div style={s.successCard}>
            <div style={s.successTitle}>¡Canje realizado con éxito!</div>
            <div style={s.successCodigo}>{canjeExitoso.codigo}</div>
            <div style={s.successSub}>Presenta este código en tu próxima visita. Válido por 30 días.</div>
            <button style={{ ...s.cancelBtn, marginTop: "12px", width: "100%", boxSizing: "border-box" }} onClick={() => setCanjeExitoso(null)}>
              Cerrar
            </button>
          </div>
        )}

        {/* Hero puntos */}
        <div style={s.heroCard}>
          <div style={s.heroBg}>★</div>
          <div style={s.heroLabel}>Tu saldo de puntos</div>
          <div style={s.heroPoints}>{puntosActuales}</div>
          <div style={s.heroPtLabel}>puntos disponibles</div>
        </div>

        {/* Canjes pendientes */}
        {canjes.length > 0 && (
          <>
            <div style={s.sectionTitle}>Canjes activos</div>
            {canjes.map(c => (
              <div key={c.id} style={s.canjeCard}>
                <div>
                  <div style={s.canjeNombre}>{c.beneficio.nombre}</div>
                  <div style={s.canjeExpira}>
                    <Clock size={11} /> Expira: {parseFechaISO(c.fecha_expiracion).toLocaleDateString("es-GT")}
                  </div>
                </div>
                <div style={s.codigoBadge}>{c.codigo}</div>
              </div>
            ))}
          </>
        )}

        {/* Catálogo de beneficios */}
        <div style={s.sectionTitle}>Catálogo de beneficios</div>
        {beneficios.length === 0 && <p style={{ color: "#7b757e", fontSize: "0.875rem" }}>No hay beneficios disponibles por el momento.</p>}
        {beneficios.map(b => {
          const canCanjear = puntosActuales >= b.puntos_requeridos;
          return (
            <div key={b.id} style={s.beneficioCard(canCanjear)}>
              <div style={s.beneficioInfo}>
                <div style={s.beneficioIconWrap(canCanjear)}>
                  <Gift size={20} color={canCanjear ? "#685681" : "#7b757e"} />
                </div>
                <div>
                  <div style={s.beneficioNombre}>{b.nombre}</div>
                  <div style={s.puntosReq(canCanjear)}>
                    <Star size={11} fill={canCanjear ? "#685681" : "#7b757e"} color={canCanjear ? "#685681" : "#7b757e"} />
                    {b.puntos_requeridos} puntos
                  </div>
                  {b.descripcion && <div style={s.beneficioDesc}>{b.descripcion}</div>}
                </div>
              </div>
              <button
                style={s.canjearBtn(canCanjear)}
                onClick={() => canCanjear && setCanjeando(b)}
                disabled={!canCanjear}
              >
                {canCanjear ? "Canjear" : `Faltan ${b.puntos_requeridos - puntosActuales} pts`}
              </button>
            </div>
          );
        })}

        {/* Historial */}
        <div style={s.sectionTitle}>Historial de visitas</div>
        {visitas.length === 0 && <p style={{ color: "#7b757e", fontSize: "0.875rem" }}>Aún no tienes visitas registradas.</p>}
        {visitas.map(v => (
          <div key={v.id} style={s.visitaRow}>
            <div>
              <div style={s.visitaFecha}>
                {parseFechaISO(v.fecha).toLocaleDateString("es-GT", { day: "2-digit", month: "long", year: "numeric" })}
              </div>
              <div style={s.visitaServicios}>
                {v.detalles_visita.map(d => d.servicio.nombre).join(", ")}
              </div>
            </div>
            <div style={s.visitaPuntos}>
              <Star size={14} fill="#685681" color="#685681" />
              +{v.puntos_ganados}
            </div>
          </div>
        ))}
      </div>

      {/* Modal confirmar canje */}
      {canjeando && (
        <div style={s.overlay} onClick={() => setCanjeando(null)}>
          <div style={s.modal} onClick={e => e.stopPropagation()}>
            <div style={s.modalIcon}><Gift size={28} color="#fff" /></div>
            <div style={s.modalTitle}>¿Canjear beneficio?</div>
            <p style={s.modalText}>
              Usarás <strong>{canjeando.puntos_requeridos} puntos</strong> para obtener:<br />
              <strong>{canjeando.nombre}</strong>
            </p>
            <div style={s.modalBtns}>
              <button style={s.cancelBtn} onClick={() => setCanjeando(null)}>Cancelar</button>
              <button style={s.confirmBtn} onClick={confirmarCanje} disabled={loading}>
                {loading ? "Canjeando..." : "Confirmar"}
              </button>
            </div>
          </div>
        </div>
      )}
    </ClienteLayout>
  );
}
