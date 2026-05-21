import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight, Check, Clock, Lock } from "lucide-react";
import ClienteLayout from "../../components/ClienteLayout";
import { useToast } from "../../context/ToastContext";
import api from "../../lib/api";
import { useNavigate } from "react-router-dom";

// ─── Helpers calendario ──────────────────────────────────────────────────────
const MESES = ["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"];
const DIAS_SEMANA = ["Lu","Ma","Mi","Ju","Vi","Sá","Do"];

function diasDelMes(year, month) {
  const primero = new Date(year, month, 1);
  const ultimo  = new Date(year, month + 1, 0);
  const inicio  = (primero.getDay() + 6) % 7; // 0=Lu
  const total   = ultimo.getDate();
  return { inicio, total };
}

function toISO(y, m, d) {
  return `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

// ─── Styles ──────────────────────────────────────────────────────────────────
const s = {
  layout: { display: "flex", gap: "32px", alignItems: "flex-start" },
  main: { flex: 1 },
  sidebar: { width: "280px", flexShrink: 0, position: "sticky", top: "84px" },

  pageTitle: { fontFamily: "'Playfair Display', serif", fontSize: "2rem", fontWeight: 700, color: "#1b1c1c", marginBottom: "6px" },
  pageSub: { color: "#7b757e", fontSize: "0.875rem", marginBottom: "32px" },

  stepTitle: (active) => ({
    display: "flex", alignItems: "center", gap: "10px",
    fontFamily: "'Playfair Display', serif", fontSize: "1.1rem", fontWeight: 700,
    color: active ? "#1b1c1c" : "#7b757e", marginBottom: active ? "16px" : "8px",
  }),
  stepNum: (done, active) => ({
    width: "28px", height: "28px", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center",
    fontSize: "0.78rem", fontWeight: 700, flexShrink: 0,
    backgroundColor: done ? "#685681" : active ? "#f3f0f8" : "#f0eded",
    color: done ? "#fff" : active ? "#685681" : "#7b757e",
    border: active ? "2px solid #685681" : "2px solid transparent",
  }),
  section: { marginBottom: "32px" },

  // Servicios
  serviciosGrid: { display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "10px" },
  servicioCard: (sel) => ({
    padding: "14px 16px", borderRadius: "12px", cursor: "pointer",
    border: `2px solid ${sel ? "#685681" : "#e0d8e8"}`,
    backgroundColor: sel ? "#f3f0f8" : "#fff",
    transition: "all 0.15s",
  }),
  servicioNombre: (sel) => ({ fontWeight: 700, fontSize: "0.9rem", color: sel ? "#685681" : "#1b1c1c" }),
  servicioPrecio: { fontSize: "0.82rem", color: "#7b757e", marginTop: "3px" },

  // Calendario
  calHeader: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" },
  calMes: { fontFamily: "'Playfair Display', serif", fontSize: "1.1rem", fontWeight: 700, color: "#1b1c1c" },
  calNavBtn: { background: "none", border: "none", cursor: "pointer", color: "#685681", display: "flex", padding: "4px" },
  calGrid: { display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: "4px" },
  calDiaLabel: { textAlign: "center", fontSize: "0.72rem", fontWeight: 600, color: "#7b757e", paddingBottom: "6px" },
  calDia: (sel, hoy, pasado, tieneNum) => ({
    width: "36px", height: "36px", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center",
    fontSize: "0.85rem", fontWeight: sel ? 700 : 500, cursor: tieneNum && !pasado ? "pointer" : "default",
    backgroundColor: sel ? "#685681" : hoy ? "#f3f0f8" : "transparent",
    color: sel ? "#fff" : pasado ? "#cbc4ce" : hoy ? "#685681" : tieneNum ? "#1b1c1c" : "transparent",
    border: hoy && !sel ? "1.5px solid #B8A4D4" : "none",
  }),

  // Horarios
  bloqueGrid: { display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "10px" },
  bloqueBtn: (sel, libre) => ({
    padding: "12px 16px", borderRadius: "10px",
    border: `2px solid ${sel ? "#685681" : libre ? "#e0d8e8" : "#f0eded"}`,
    backgroundColor: sel ? "#f3f0f8" : libre ? "#fff" : "#faf8fc",
    cursor: libre ? "pointer" : "not-allowed",
    display: "flex", alignItems: "center", gap: "8px",
    color: sel ? "#685681" : libre ? "#1b1c1c" : "#cbc4ce",
    fontWeight: sel ? 700 : 500, fontSize: "0.875rem", transition: "all 0.15s",
  }),

  // Sidebar resumen
  sideCard: { backgroundColor: "#fff", borderRadius: "16px", padding: "24px", boxShadow: "0 2px 16px rgba(0,0,0,0.07)" },
  sideTitle: { fontFamily: "'Playfair Display', serif", fontSize: "1.1rem", fontWeight: 700, color: "#1b1c1c", marginBottom: "16px" },
  sideRow: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "12px", fontSize: "0.85rem" },
  sideLabel: { color: "#7b757e" },
  sideVal: { fontWeight: 600, color: "#1b1c1c", textAlign: "right", maxWidth: "160px" },
  divider: { borderTop: "1px solid #f0eded", margin: "16px 0" },
  totalRow: { display: "flex", justifyContent: "space-between", fontFamily: "'Playfair Display', serif", fontSize: "1.1rem", fontWeight: 700, color: "#685681" },
  confirmBtn: { width: "100%", marginTop: "20px", padding: "14px", borderRadius: "12px", border: "none", background: "linear-gradient(to right, #B8A4D4, #F4C4D8)", color: "#fff", fontWeight: 700, fontSize: "0.95rem", cursor: "pointer", boxSizing: "border-box" },
  disabledBtn: { width: "100%", marginTop: "20px", padding: "14px", borderRadius: "12px", border: "none", backgroundColor: "#f0eded", color: "#7b757e", fontWeight: 700, fontSize: "0.95rem", cursor: "not-allowed", boxSizing: "border-box" },
  placeholder: { color: "#cbc4ce", fontStyle: "italic", fontSize: "0.82rem" },
};

export default function Agendar() {
  const navigate = useNavigate();
  const [servicios, setServicios]   = useState([]);
  const [bloques, setBloques]       = useState([]);
  const [diasCerrados, setDiasCerrados] = useState(new Set());
  const [diasAtencion, setDiasAtencion] = useState([true, true, true, true, true, true]); // Lun-Sáb
  const [serviciosSel, setServiciosSel] = useState([]);
  const [fechaSel, setFechaSel]     = useState(null); // "YYYY-MM-DD"
  const [bloqueSel, setBloqueSel]   = useState(null);
  const [calMes, setCalMes]         = useState(() => { const d = new Date(); return { y: d.getFullYear(), m: d.getMonth() }; });
  const [loading, setLoading]       = useState(false);
  const toast = useToast();
  const hoy = new Date(); hoy.setHours(0,0,0,0);

  useEffect(() => {
    api.get("/cliente/servicios").then(r => setServicios(r.data.filter(s => s.activo)));
    api.get("/cliente/dias-cerrados").then(r => {
      setDiasCerrados(new Set(r.data.map(d => d.fecha.split("T")[0])));
    }).catch(() => {});
    api.get("/cliente/configuracion").then(r => {
      setDiasAtencion(r.data.dias_atencion);
    }).catch(() => {});
  }, []);

  useEffect(() => {
    if (!fechaSel) { setBloques([]); return; }
    api.get(`/cliente/disponibilidad?fecha=${fechaSel}`).then(r => setBloques(r.data));
  }, [fechaSel]);

  // Reset bloque si cambia la fecha
  useEffect(() => { setBloqueSel(null); }, [fechaSel]);

  const toggleServicio = (sv) => {
    setServiciosSel(prev =>
      prev.some(s => s.id === sv.id)
        ? prev.filter(s => s.id !== sv.id)
        : [...prev, sv]
    );
  };

  const totalPrecio = serviciosSel.reduce((sum, sv) => sum + Number(sv.precio), 0);
  const hayServicios = serviciosSel.length > 0;
  const { inicio, total } = diasDelMes(calMes.y, calMes.m);

  const confirmar = async () => {
    if (!hayServicios || !fechaSel || !bloqueSel) return;
    setLoading(true);
    try {
      await api.post("/cliente/citas", {
        bloque_id: bloqueSel.id,
        fecha: fechaSel,
        notas: serviciosSel.map(s => s.nombre).join(", "),
      });
      navigate("/cliente/mis-citas");
    } catch (err) {
      toast.show(err.response?.data?.error || "Error al agendar");
    } finally { setLoading(false); }
  };

  const fmtFecha = (iso) => {
    if (!iso) return null;
    const [y, m, d] = iso.split("-").map(Number);
    return new Date(y, m - 1, d).toLocaleDateString("es-GT", { weekday: "long", day: "numeric", month: "long" });
  };

  const listo = hayServicios && fechaSel && bloqueSel;

  return (
    <ClienteLayout>
      <div style={s.pageTitle}>Agendar una cita</div>
      <p style={s.pageSub}>Selecciona el servicio, fecha y horario disponible para tu próxima experiencia de belleza.</p>

      <div style={s.layout}>
        <div style={s.main}>

          {/* Paso 1 — Servicio */}
          <div style={s.section}>
            <div style={s.stepTitle(true)}>
              <span style={s.stepNum(hayServicios, !hayServicios)}>
                {hayServicios ? <Check size={14} /> : "1"}
              </span>
              Selecciona tus Servicios
              {hayServicios && <span style={{ fontSize: "0.78rem", fontWeight: 500, color: "#685681", marginLeft: "4px" }}>({serviciosSel.length} seleccionado{serviciosSel.length > 1 ? "s" : ""})</span>}
            </div>
            <div style={s.serviciosGrid}>
              {servicios.map(sv => {
                const sel = serviciosSel.some(s => s.id === sv.id);
                return (
                  <div key={sv.id} style={s.servicioCard(sel)} onClick={() => toggleServicio(sv)}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                      <div style={s.servicioNombre(sel)}>{sv.nombre}</div>
                      {sel && <Check size={15} color="#685681" style={{ flexShrink: 0, marginLeft: "6px" }} />}
                    </div>
                    <div style={s.servicioPrecio}>Q{Number(sv.precio).toFixed(0)}</div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Paso 2 — Fecha */}
          <div style={s.section}>
            <div style={s.stepTitle(hayServicios)}>
              <span style={s.stepNum(!!fechaSel, hayServicios && !fechaSel)}>
                {fechaSel ? <Check size={14} /> : "2"}
              </span>
              Fecha
            </div>
            {hayServicios && (
              <div style={{ backgroundColor: "#fff", borderRadius: "14px", padding: "20px", boxShadow: "0 2px 12px rgba(0,0,0,0.06)", maxWidth: "320px" }}>
                <div style={s.calHeader}>
                  <button style={s.calNavBtn} onClick={() => setCalMes(p => { const d = new Date(p.y, p.m - 1); return { y: d.getFullYear(), m: d.getMonth() }; })}><ChevronLeft size={16} /></button>
                  <span style={s.calMes}>{MESES[calMes.m]} {calMes.y}</span>
                  <button style={s.calNavBtn} onClick={() => setCalMes(p => { const d = new Date(p.y, p.m + 1); return { y: d.getFullYear(), m: d.getMonth() }; })}><ChevronRight size={16} /></button>
                </div>
                <div style={s.calGrid}>
                  {DIAS_SEMANA.map(d => <div key={d} style={s.calDiaLabel}>{d}</div>)}
                  {Array.from({ length: inicio }).map((_, i) => <div key={`e${i}`} />)}
                  {Array.from({ length: total }, (_, i) => i + 1).map(d => {
                    const iso = toISO(calMes.y, calMes.m, d);
                    const fecha = new Date(calMes.y, calMes.m, d);
                    const pasado = fecha < hoy;
                    const diaSemana = fecha.getDay(); // 0=Dom, 1=Lun...6=Sáb
                    const esDomingo = diaSemana === 0;
                    const nolaboral = diaSemana > 0 && !diasAtencion[diaSemana - 1];
                    const bloqueado = pasado || esDomingo || nolaboral || diasCerrados.has(iso);
                    const esSel = fechaSel === iso;
                    const esHoy = fecha.toDateString() === hoy.toDateString();
                    return (
                      <div key={d} style={{ display: "flex", justifyContent: "center" }}>
                        <div
                          style={s.calDia(esSel, esHoy, bloqueado, true)}
                          onClick={() => !bloqueado && setFechaSel(iso)}
                        >{d}</div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Paso 3 — Horario */}
          <div style={s.section}>
            <div style={s.stepTitle(!!fechaSel)}>
              <span style={s.stepNum(!!bloqueSel, !!fechaSel && !bloqueSel)}>
                {bloqueSel ? <Check size={14} /> : "3"}
              </span>
              Horario
            </div>
            {fechaSel && (
              <div style={s.bloqueGrid}>
                {bloques.map(b => (
                  <div key={b.id} style={s.bloqueBtn(bloqueSel?.id === b.id, b.disponible)} onClick={() => b.disponible && setBloqueSel(b)}>
                    {b.disponible ? <Clock size={15} /> : <Lock size={15} />}
                    {b.nombre}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Sidebar resumen */}
        <div style={s.sidebar}>
          <div style={s.sideCard}>
            <div style={s.sideTitle}>Resumen de Cita</div>
            <div style={s.sideRow}>
              <span style={s.sideLabel}>Servicios</span>
              <span style={s.sideVal}>
                {hayServicios
                  ? serviciosSel.map(s => s.nombre).join(", ")
                  : <span style={s.placeholder}>Sin seleccionar</span>}
              </span>
            </div>
            <div style={s.sideRow}>
              <span style={s.sideLabel}>Fecha</span>
              <span style={s.sideVal}>{fechaSel ? fmtFecha(fechaSel) : <span style={s.placeholder}>Sin seleccionar</span>}</span>
            </div>
            <div style={s.sideRow}>
              <span style={s.sideLabel}>Hora</span>
              <span style={s.sideVal}>{bloqueSel ? bloqueSel.nombre : <span style={s.placeholder}>Sin seleccionar</span>}</span>
            </div>
            {hayServicios && (
              <>
                <div style={s.divider} />
                <div style={s.totalRow}>
                  <span>Total</span>
                  <span>Q{totalPrecio.toFixed(2)}</span>
                </div>
              </>
            )}
            <button
              style={listo ? s.confirmBtn : s.disabledBtn}
              onClick={confirmar}
              disabled={!listo || loading}
            >
              {loading ? "Agendando..." : "Confirmar cita"}
            </button>
          </div>
        </div>
      </div>
    </ClienteLayout>
  );
}
