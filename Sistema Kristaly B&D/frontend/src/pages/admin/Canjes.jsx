import { useState, useEffect } from "react";
import { Check, X, Search, Tag, RefreshCw, Trash2 } from "lucide-react";
import AdminLayout from "../../components/AdminLayout";
import { useToast } from "../../context/ToastContext";
import api from "../../lib/api";
import { parseFechaISO } from "../../lib/dates";

const ESTADOS = ["Todos", "PENDIENTE", "USADO", "EXPIRADO"];

const s = {
  header: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "28px" },
  title: { fontFamily: "'Playfair Display', serif", fontSize: "2rem", fontWeight: 700, color: "#1b1c1c", margin: 0 },
  subtitle: { color: "#7b757e", fontSize: "0.875rem", marginTop: "4px" },
  toolbar: { display: "flex", gap: "12px", alignItems: "center", marginBottom: "20px" },
  searchWrap: { position: "relative", flex: 1, maxWidth: "320px" },
  searchIcon: { position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: "#7b757e", display: "flex" },
  searchInput: { width: "100%", paddingLeft: "38px", paddingRight: "12px", paddingTop: "10px", paddingBottom: "10px", borderRadius: "10px", border: "1.5px solid #e0d8e8", backgroundColor: "#fff", fontSize: "0.875rem", outline: "none", boxSizing: "border-box" },
  filterBtn: (active) => ({ padding: "7px 16px", borderRadius: "20px", border: "none", cursor: "pointer", fontSize: "0.8rem", fontWeight: 500, backgroundColor: active ? "#685681" : "#f0eded", color: active ? "#fff" : "#49454d", transition: "all 0.15s" }),
  table: { width: "100%", borderCollapse: "collapse", backgroundColor: "#fff", borderRadius: "14px", overflow: "hidden", boxShadow: "0 2px 16px rgba(0,0,0,0.07)" },
  th: { padding: "14px 16px", textAlign: "left", fontSize: "0.78rem", fontWeight: 600, color: "#7b757e", backgroundColor: "#faf8fc", borderBottom: "1px solid #f0eded", textTransform: "uppercase", letterSpacing: "0.04em" },
  td: { padding: "14px 16px", fontSize: "0.875rem", color: "#1b1c1c", borderBottom: "1px solid #f8f6fa" },
  avatar: { width: "36px", height: "36px", borderRadius: "50%", background: "linear-gradient(135deg, #B8A4D4, #F4C4D8)", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: 700, fontSize: "0.875rem" },
  codigoBadge: { fontFamily: "monospace", fontSize: "0.95rem", fontWeight: 700, color: "#685681", backgroundColor: "#f3f0f8", padding: "4px 10px", borderRadius: "8px", letterSpacing: "0.08em" },
  estadoBadge: (estado) => {
    const map = {
      PENDIENTE: ["#fff7ed", "#ea580c"],
      USADO:     ["#dcfce7", "#16a34a"],
      EXPIRADO:  ["#f0eded", "#49454d"],
    };
    const [bg, color] = map[estado] || ["#f0eded", "#49454d"];
    return { display: "inline-block", padding: "3px 10px", borderRadius: "20px", fontSize: "0.75rem", fontWeight: 600, backgroundColor: bg, color };
  },
  usarBtn: { display: "flex", alignItems: "center", gap: "5px", background: "none", border: "1.5px solid #86efac", borderRadius: "8px", padding: "6px 12px", cursor: "pointer", color: "#16a34a", fontSize: "0.8rem", fontWeight: 600, backgroundColor: "#f0fdf4" },
  cancelarBtn: { display: "flex", alignItems: "center", gap: "5px", background: "none", border: "1.5px solid #fca5a5", borderRadius: "8px", padding: "6px 12px", cursor: "pointer", color: "#dc2626", fontSize: "0.8rem", fontWeight: 600 },
  reactivarBtn: { display: "flex", alignItems: "center", gap: "5px", background: "none", border: "1.5px solid #b8a4d4", borderRadius: "8px", padding: "6px 12px", cursor: "pointer", color: "#685681", fontSize: "0.8rem", fontWeight: 600, backgroundColor: "#f3f0f8" },
  eliminarBtn: { display: "flex", alignItems: "center", gap: "5px", background: "none", border: "1.5px solid #fca5a5", borderRadius: "8px", padding: "6px 10px", cursor: "pointer", color: "#dc2626", fontSize: "0.8rem", fontWeight: 500 },
  actionBtns: { display: "flex", gap: "6px" },
  emptyRow: { textAlign: "center", color: "#7b757e", padding: "40px" },
  overlay: { position: "fixed", inset: 0, backgroundColor: "rgba(0,0,0,0.4)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 200 },
  confirmModal: { backgroundColor: "#fff", borderRadius: "20px", padding: "36px", width: "100%", maxWidth: "380px", boxShadow: "0 20px 60px rgba(0,0,0,0.15)", textAlign: "center" },
  confirmIcon: (color) => ({ width: "56px", height: "56px", borderRadius: "50%", backgroundColor: color === "green" ? "#dcfce7" : "#fee2e2", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }),
  confirmTitle: { fontFamily: "'Playfair Display', serif", fontSize: "1.25rem", fontWeight: 700, color: "#1b1c1c", marginBottom: "8px" },
  confirmText: { color: "#7b757e", fontSize: "0.875rem", marginBottom: "24px" },
  modalBtns: { display: "flex", gap: "10px" },
  greenBtn: { flex: 1, padding: "12px", borderRadius: "10px", border: "none", backgroundColor: "#16a34a", color: "#fff", fontWeight: 600, cursor: "pointer" },
  dangerBtn: { flex: 1, padding: "12px", borderRadius: "10px", border: "none", backgroundColor: "#dc2626", color: "#fff", fontWeight: 600, cursor: "pointer" },
  cancelBtn: { flex: 1, padding: "12px", borderRadius: "10px", border: "1.5px solid #e0d8e8", backgroundColor: "#fff", color: "#49454d", fontWeight: 600, cursor: "pointer" },
};

export default function Canjes() {
  const [canjes, setCanjes] = useState([]);
  const [filtro, setFiltro] = useState("Todos");
  const [busqueda, setBusqueda] = useState("");
  const [confirmUsado, setConfirmUsado] = useState(null);
  const [confirmCancelar, setConfirmCancelar] = useState(null);
  const [confirmReactivar, setConfirmReactivar] = useState(null);
  const [confirmEliminar, setConfirmEliminar] = useState(null);
  const [loading, setLoading] = useState(false);
  const toast = useToast();

  const cargar = async () => {
    const { data } = await api.get("/admin/canjes");
    setCanjes(data);
  };

  useEffect(() => { cargar(); }, []);

  const canjesFiltrados = canjes.filter(c => {
    const matchEstado = filtro === "Todos" || c.estado === filtro;
    const matchBusqueda =
      c.clienta.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
      c.codigo.toLowerCase().includes(busqueda.toLowerCase()) ||
      c.beneficio.nombre.toLowerCase().includes(busqueda.toLowerCase());
    return matchEstado && matchBusqueda;
  });

  const marcarUsado = async () => {
    if (!confirmUsado) return;
    setLoading(true);
    try {
      await api.put(`/admin/canjes/${confirmUsado.id}/usar`);
      setConfirmUsado(null);
      cargar();
    } catch (err) {
      toast.show(err.response?.data?.error || "Error al marcar como usado");
      setConfirmUsado(null);
    } finally {
      setLoading(false);
    }
  };

  const cancelar = async () => {
    if (!confirmCancelar) return;
    setLoading(true);
    try {
      const { data } = await api.put(`/admin/canjes/${confirmCancelar.id}/cancelar`);
      toast.show(`Canje cancelado. Se devolvieron ${data.puntos_devueltos} puntos a ${confirmCancelar.clienta.nombre}.`, "success");
      setConfirmCancelar(null);
      cargar();
    } catch (err) {
      toast.show(err.response?.data?.error || "Error al cancelar");
      setConfirmCancelar(null);
    } finally {
      setLoading(false);
    }
  };

  const reactivar = async () => {
    if (!confirmReactivar) return;
    setLoading(true);
    try {
      await api.put(`/admin/canjes/${confirmReactivar.id}/reactivar`);
      toast.show(`Canje reactivado. Nuevo vencimiento: 15 días.`, "success");
      setConfirmReactivar(null);
      cargar();
    } catch (err) {
      toast.show(err.response?.data?.error || "Error al reactivar");
      setConfirmReactivar(null);
    } finally {
      setLoading(false);
    }
  };

  const eliminar = async () => {
    if (!confirmEliminar) return;
    setLoading(true);
    try {
      await api.delete(`/admin/canjes/${confirmEliminar.id}`);
      toast.show("Canje eliminado", "success");
      setConfirmEliminar(null);
      cargar();
    } catch (err) {
      toast.show(err.response?.data?.error || "Error al eliminar");
      setConfirmEliminar(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AdminLayout>
      <div style={s.header}>
        <div>
          <h1 style={s.title}>Canjes</h1>
          <p style={s.subtitle}>Gestiona los canjes de beneficios. Marca como usado cuando la clienta presente su código.</p>
        </div>
      </div>

      <div style={s.toolbar}>
        <div style={s.searchWrap}>
          <span style={s.searchIcon}><Search size={16} /></span>
          <input
            style={s.searchInput}
            placeholder="Buscar por clienta, código o beneficio..."
            value={busqueda}
            onChange={e => setBusqueda(e.target.value)}
          />
        </div>
        {ESTADOS.map(e => (
          <button key={e} style={s.filterBtn(filtro === e)} onClick={() => setFiltro(e)}>
            {e === "Todos" ? "Todos" : e.charAt(0) + e.slice(1).toLowerCase()}
          </button>
        ))}
      </div>

      <table style={s.table}>
        <thead>
          <tr>
            {["Clienta", "Beneficio", "Código", "Estado", "Expira", "Acciones"].map(h => (
              <th key={h} style={s.th}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {canjesFiltrados.map(c => (
            <tr key={c.id}>
              <td style={s.td}>
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <div style={s.avatar}>{c.clienta.nombre[0]?.toUpperCase()}</div>
                  <div>
                    <div style={{ fontWeight: 600 }}>{c.clienta.nombre}</div>
                    <div style={{ fontSize: "0.75rem", color: "#7b757e" }}>{c.clienta.email}</div>
                  </div>
                </div>
              </td>
              <td style={s.td}>
                <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                  <Tag size={13} color="#685681" />
                  {c.beneficio.nombre}
                </div>
                <div style={{ fontSize: "0.75rem", color: "#7b757e", marginTop: "2px" }}>
                  {c.beneficio.puntos_requeridos} pts
                </div>
              </td>
              <td style={s.td}>
                <span style={s.codigoBadge}>{c.codigo}</span>
              </td>
              <td style={s.td}>
                <span style={s.estadoBadge(c.estado)}>{c.estado.charAt(0) + c.estado.slice(1).toLowerCase()}</span>
              </td>
              <td style={s.td}>
                {parseFechaISO(c.fecha_expiracion).toLocaleDateString("es-GT", { day: "2-digit", month: "short", year: "numeric" })}
              </td>
              <td style={s.td}>
                <div style={s.actionBtns}>
                  {c.estado === "PENDIENTE" && <>
                    <button style={s.usarBtn} onClick={() => setConfirmUsado(c)}>
                      <Check size={13} /> Marcar usado
                    </button>
                    <button style={s.cancelarBtn} onClick={() => setConfirmCancelar(c)}>
                      <X size={13} /> Cancelar
                    </button>
                  </>}
                  {c.estado === "EXPIRADO" &&
                    <button style={s.reactivarBtn} onClick={() => setConfirmReactivar(c)}>
                      <RefreshCw size={13} /> Reactivar
                    </button>
                  }
                  {(c.estado === "USADO" || c.estado === "EXPIRADO") &&
                    <button style={s.eliminarBtn} onClick={() => setConfirmEliminar(c)}>
                      <Trash2 size={13} /> Eliminar
                    </button>
                  }
                </div>
              </td>
            </tr>
          ))}
          {canjesFiltrados.length === 0 && (
            <tr>
              <td colSpan={6} style={s.emptyRow}>No hay canjes que coincidan con el filtro</td>
            </tr>
          )}
        </tbody>
      </table>

      {/* Confirmar marcar como usado */}
      {confirmUsado && (
        <div style={s.overlay} onClick={() => setConfirmUsado(null)}>
          <div style={s.confirmModal} onClick={e => e.stopPropagation()}>
            <div style={s.confirmIcon("green")}><Check size={24} color="#16a34a" /></div>
            <h3 style={s.confirmTitle}>¿Marcar como usado?</h3>
            <p style={s.confirmText}>
              Confirma que <strong>{confirmUsado.clienta.nombre}</strong> presentó el código{" "}
              <strong style={{ fontFamily: "monospace", color: "#685681" }}>{confirmUsado.codigo}</strong>{" "}
              para canjear <strong>{confirmUsado.beneficio.nombre}</strong>.
            </p>
            <div style={s.modalBtns}>
              <button style={s.cancelBtn} onClick={() => setConfirmUsado(null)}>Cancelar</button>
              <button style={s.greenBtn} onClick={marcarUsado} disabled={loading}>
                {loading ? "Guardando..." : "Confirmar"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmar cancelar canje */}
      {confirmCancelar && (
        <div style={s.overlay} onClick={() => setConfirmCancelar(null)}>
          <div style={s.confirmModal} onClick={e => e.stopPropagation()}>
            <div style={s.confirmIcon("red")}><X size={24} color="#dc2626" /></div>
            <h3 style={s.confirmTitle}>¿Cancelar canje?</h3>
            <p style={s.confirmText}>
              Se devolverán <strong>{confirmCancelar.beneficio.puntos_requeridos} puntos</strong> a{" "}
              <strong>{confirmCancelar.clienta.nombre}</strong>.
            </p>
            <div style={s.modalBtns}>
              <button style={s.cancelBtn} onClick={() => setConfirmCancelar(null)}>No cancelar</button>
              <button style={s.dangerBtn} onClick={cancelar} disabled={loading}>
                {loading ? "Procesando..." : "Sí, cancelar"}
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Confirmar reactivar */}
      {confirmReactivar && (
        <div style={s.overlay} onClick={() => setConfirmReactivar(null)}>
          <div style={s.confirmModal} onClick={e => e.stopPropagation()}>
            <div style={s.confirmIcon("green")}><RefreshCw size={24} color="#685681" /></div>
            <h3 style={s.confirmTitle}>¿Reactivar canje?</h3>
            <p style={s.confirmText}>
              Se extenderá el canje de <strong>{confirmReactivar.clienta.nombre}</strong> por{" "}
              <strong>15 días adicionales</strong>. El código{" "}
              <strong style={{ fontFamily: "monospace", color: "#685681" }}>{confirmReactivar.codigo}</strong>{" "}
              volverá a estar disponible.
            </p>
            <div style={s.modalBtns}>
              <button style={s.cancelBtn} onClick={() => setConfirmReactivar(null)}>Cancelar</button>
              <button style={{ ...s.greenBtn, backgroundColor: "#685681" }} onClick={reactivar} disabled={loading}>
                {loading ? "Reactivando..." : "Reactivar 15 días"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmar eliminar */}
      {confirmEliminar && (
        <div style={s.overlay} onClick={() => setConfirmEliminar(null)}>
          <div style={s.confirmModal} onClick={e => e.stopPropagation()}>
            <div style={s.confirmIcon("red")}><Trash2 size={24} color="#dc2626" /></div>
            <h3 style={s.confirmTitle}>¿Eliminar canje?</h3>
            <p style={s.confirmText}>
              Se eliminará el registro del canje de <strong>{confirmEliminar.clienta.nombre}</strong>.
              Esta acción no se puede deshacer.
            </p>
            <div style={s.modalBtns}>
              <button style={s.cancelBtn} onClick={() => setConfirmEliminar(null)}>Cancelar</button>
              <button style={s.dangerBtn} onClick={eliminar} disabled={loading}>
                {loading ? "Eliminando..." : "Sí, eliminar"}
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
