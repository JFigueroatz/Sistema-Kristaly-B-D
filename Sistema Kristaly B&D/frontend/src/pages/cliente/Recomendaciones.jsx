import { useState, useEffect } from "react";
import { Sparkles, ChevronDown, ChevronUp, Clock } from "lucide-react";
import ClienteLayout from "../../components/ClienteLayout";
import api from "../../lib/api";
import { parseFechaISO } from "../../lib/dates";

const s = {
  page: { minHeight: "100vh", backgroundColor: "#FCF9F8", fontFamily: "'Plus Jakarta Sans', sans-serif", padding: "32px 24px" },
  maxW: { maxWidth: "680px", margin: "0 auto" },
  title: { fontFamily: "'Playfair Display', serif", fontSize: "1.75rem", fontWeight: 700, color: "#1b1c1c", marginBottom: "4px" },
  sub: { color: "#7b757e", fontSize: "0.875rem", marginBottom: "28px" },
  heroCard: {
    background: "linear-gradient(135deg, #685681, #B8A4D4)",
    borderRadius: "20px", padding: "32px", color: "#fff",
    marginBottom: "28px", position: "relative", overflow: "hidden",
  },
  heroBg: { position: "absolute", right: "-10px", top: "-10px", opacity: 0.08, fontSize: "9rem", userSelect: "none" },
  heroTitle: { fontFamily: "'Playfair Display', serif", fontSize: "1.35rem", fontWeight: 700, marginBottom: "8px" },
  heroDesc: { fontSize: "0.875rem", opacity: 0.9, lineHeight: 1.5, marginBottom: "20px" },
  genBtn: {
    display: "inline-flex", alignItems: "center", gap: "8px",
    padding: "12px 24px", borderRadius: "12px", border: "none",
    backgroundColor: "#fff", color: "#685681",
    fontWeight: 700, fontSize: "0.9rem", cursor: "pointer",
    boxShadow: "0 2px 12px rgba(0,0,0,0.15)",
  },
  genBtnDisabled: {
    display: "inline-flex", alignItems: "center", gap: "8px",
    padding: "12px 24px", borderRadius: "12px", border: "none",
    backgroundColor: "rgba(255,255,255,0.4)", color: "rgba(255,255,255,0.8)",
    fontWeight: 700, fontSize: "0.9rem", cursor: "not-allowed",
  },
  loadingWrap: {
    backgroundColor: "#fff", borderRadius: "16px", padding: "32px",
    textAlign: "center", marginBottom: "20px",
    boxShadow: "0 2px 16px rgba(104,86,129,0.08)",
    border: "1.5px solid #e8e0f0",
  },
  spinner: {
    width: "40px", height: "40px", borderRadius: "50%",
    border: "3px solid #e8e0f0", borderTop: "3px solid #685681",
    animation: "spin 0.8s linear infinite", margin: "0 auto 16px",
  },
  loadingText: { color: "#7b757e", fontSize: "0.875rem" },
  resultCard: {
    backgroundColor: "#fff", borderRadius: "16px", padding: "28px",
    marginBottom: "20px", boxShadow: "0 2px 16px rgba(104,86,129,0.08)",
    border: "1.5px solid #e8e0f0",
  },
  resultHeader: { display: "flex", alignItems: "center", gap: "10px", marginBottom: "16px" },
  resultIconWrap: {
    width: "40px", height: "40px", borderRadius: "12px",
    background: "linear-gradient(135deg, #B8A4D4, #F4C4D8)",
    display: "flex", alignItems: "center", justifyContent: "center",
  },
  resultTitle: { fontFamily: "'Playfair Display', serif", fontSize: "1.1rem", fontWeight: 700, color: "#1b1c1c" },
  resultDate: { fontSize: "0.75rem", color: "#b0aab5", marginLeft: "auto" },
  resultText: { fontSize: "0.9rem", color: "#49454d", lineHeight: 1.7, whiteSpace: "pre-wrap" },
  serviciosBadge: { display: "flex", flexWrap: "wrap", gap: "6px", marginTop: "16px" },
  badge: {
    fontSize: "0.75rem", fontWeight: 600, color: "#685681",
    backgroundColor: "#f3f0f8", borderRadius: "8px", padding: "4px 10px",
  },
  sectionTitle: { fontFamily: "'Playfair Display', serif", fontSize: "1.1rem", fontWeight: 700, color: "#1b1c1c", marginBottom: "12px", marginTop: "32px" },
  historialCard: {
    backgroundColor: "#fff", borderRadius: "12px", padding: "16px 18px",
    marginBottom: "8px", border: "1.5px solid #f0eded", cursor: "pointer",
  },
  historialHeader: { display: "flex", alignItems: "center", justifyContent: "space-between" },
  historialFecha: { display: "flex", alignItems: "center", gap: "6px", fontSize: "0.8rem", color: "#7b757e" },
  historialPreview: { fontSize: "0.83rem", color: "#7b757e", marginTop: "8px", lineHeight: 1.5, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" },
  historialExpanded: { fontSize: "0.83rem", color: "#49454d", marginTop: "8px", lineHeight: 1.7, whiteSpace: "pre-wrap" },
  errorCard: {
    backgroundColor: "#fff5f5", borderRadius: "12px", padding: "16px 18px",
    marginBottom: "20px", border: "1.5px solid #fecaca",
    color: "#dc2626", fontSize: "0.875rem",
  },
};

function formatFecha(date) {
  return parseFechaISO(date).toLocaleDateString("es-GT", { day: "2-digit", month: "long", year: "numeric" });
}

export default function Recomendaciones() {
  const [recomendacion, setRecomendacion] = useState(null);
  const [historial, setHistorial] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [expandido, setExpandido] = useState(null);

  useEffect(() => {
    api.get("/cliente/recomendaciones").then(({ data }) => {
      setHistorial(data.recomendaciones);
    });
  }, []);

  const generar = async () => {
    setLoading(true);
    setError(null);
    setRecomendacion(null);
    try {
      const { data } = await api.post("/cliente/recomendaciones");
      setRecomendacion(data.recomendacion);
      setHistorial(data.historial);
    } catch (err) {
      setError(err.response?.data?.error || "Ocurrió un error al generar las recomendaciones.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ClienteLayout>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      <div style={s.maxW}>
          <div style={s.title}>Recomendaciones</div>
          <p style={s.sub}>Recomendaciones personalizadas basadas en tu historial de visitas.</p>

          {/* Hero card con botón generar */}
          <div style={s.heroCard}>
            <div style={s.heroBg}>✨</div>
            <div style={s.heroTitle}>Tu asesora de belleza IA</div>
            <p style={s.heroDesc}>
              Analizo tus visitas anteriores y te sugiero los servicios que más se adaptan a ti.
              Cada recomendación es única y personalizada.
            </p>
            <button
              style={loading ? s.genBtnDisabled : s.genBtn}
              onClick={generar}
              disabled={loading}
            >
              <Sparkles size={18} />
              {loading ? "Analizando tu perfil..." : "Generar recomendaciones"}
            </button>
          </div>

          {/* Error */}
          {error && <div style={s.errorCard}>{error}</div>}

          {/* Loading */}
          {loading && (
            <div style={s.loadingWrap}>
              <div style={s.spinner} />
              <p style={s.loadingText}>Analizando tu historial de visitas...</p>
            </div>
          )}

          {/* Resultado actual */}
          {recomendacion && !loading && (
            <div style={s.resultCard}>
              <div style={s.resultHeader}>
                <div style={s.resultIconWrap}>
                  <Sparkles size={18} color="#fff" />
                </div>
                <div style={s.resultTitle}>Tu recomendación personalizada</div>
                {recomendacion.created_at && (
                  <span style={s.resultDate}>{formatFecha(recomendacion.created_at)}</span>
                )}
              </div>
              <div style={s.resultText}>{recomendacion.contenido}</div>
              {recomendacion.servicios_sugeridos && (
                <div style={s.serviciosBadge}>
                  {recomendacion.servicios_sugeridos.split(", ").map((sv) => (
                    <span key={sv} style={s.badge}>{sv}</span>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Historial anterior */}
          {historial.length > 0 && (
            <>
              <div style={s.sectionTitle}>Recomendaciones anteriores</div>
              {historial
                .filter((r) => r.id !== recomendacion?.id)
                .map((r) => (
                  <div
                    key={r.id}
                    style={s.historialCard}
                    onClick={() => setExpandido(expandido === r.id ? null : r.id)}
                  >
                    <div style={s.historialHeader}>
                      <div style={s.historialFecha}>
                        <Clock size={13} />
                        {formatFecha(r.created_at)}
                      </div>
                      {expandido === r.id ? <ChevronUp size={16} color="#7b757e" /> : <ChevronDown size={16} color="#7b757e" />}
                    </div>
                    {expandido === r.id ? (
                      <div style={s.historialExpanded}>{r.contenido}</div>
                    ) : (
                      <div style={s.historialPreview}>{r.contenido}</div>
                    )}
                  </div>
                ))}
            </>
          )}

          {/* Estado vacío inicial */}
          {!loading && !recomendacion && historial.length === 0 && (
            <div style={{ textAlign: "center", padding: "40px 0", color: "#7b757e" }}>
              <p style={{ fontSize: "0.875rem" }}>Presiona el botón para recibir tu primera recomendación personalizada.</p>
            </div>
          )}
        </div>
    </ClienteLayout>
  );
}
