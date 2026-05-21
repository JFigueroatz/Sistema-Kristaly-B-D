import { useState, useEffect } from "react";
import { Plus, Pencil, Clock, ToggleLeft, ToggleRight, Trash2 } from "lucide-react";
import AdminLayout from "../../components/AdminLayout";
import { useToast } from "../../context/ToastContext";
import api from "../../lib/api";

const s = {
  header: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "28px" },
  title: { fontFamily: "'Playfair Display', serif", fontSize: "2rem", fontWeight: 700, color: "#1b1c1c", margin: 0 },
  subtitle: { color: "#7b757e", fontSize: "0.875rem", marginTop: "4px" },
  newBtn: { display: "flex", alignItems: "center", gap: "8px", padding: "10px 20px", borderRadius: "12px", border: "none", background: "linear-gradient(to right, #B8A4D4, #F4C4D8)", color: "#fff", fontWeight: 600, fontSize: "0.875rem", cursor: "pointer", boxShadow: "0 4px 12px rgba(184,164,212,0.35)" },
  grid: { display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "20px" },
  card: { backgroundColor: "#fff", borderRadius: "16px", padding: "24px", boxShadow: "0 2px 16px rgba(0,0,0,0.07)", display: "flex", flexDirection: "column", gap: "8px" },
  cardTop: { display: "flex", justifyContent: "space-between", alignItems: "center" },
  badge: (activo) => ({ display: "inline-block", padding: "3px 10px", borderRadius: "20px", fontSize: "0.72rem", fontWeight: 600, backgroundColor: activo ? "#dcfce7" : "#fee2e2", color: activo ? "#16a34a" : "#dc2626" }),
  price: { fontFamily: "'Playfair Display', serif", fontSize: "1.5rem", fontWeight: 700, color: "#685681" },
  name: { fontWeight: 700, fontSize: "1rem", color: "#1b1c1c" },
  desc: { fontSize: "0.82rem", color: "#7b757e", lineHeight: 1.5 },
  dur: { display: "flex", alignItems: "center", gap: "5px", fontSize: "0.78rem", color: "#7b757e" },
  cardBtns: { display: "flex", gap: "8px", marginTop: "8px" },
  editBtn: { flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: "6px", padding: "8px", borderRadius: "8px", border: "1.5px solid #e0d8e8", backgroundColor: "#fff", color: "#685681", fontWeight: 600, fontSize: "0.8rem", cursor: "pointer" },
  deleteBtn: { flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: "6px", padding: "8px", borderRadius: "8px", border: "1.5px solid #fca5a5", backgroundColor: "#fff5f5", color: "#dc2626", fontWeight: 600, fontSize: "0.8rem", cursor: "pointer" },
  toggleBtn: (activo) => ({ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: "6px", padding: "8px", borderRadius: "8px", border: "none", backgroundColor: activo ? "#fee2e2" : "#dcfce7", color: activo ? "#dc2626" : "#16a34a", fontWeight: 600, fontSize: "0.8rem", cursor: "pointer" }),
  overlay: { position: "fixed", inset: 0, backgroundColor: "rgba(0,0,0,0.4)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 200 },
  modal: { backgroundColor: "#fff", borderRadius: "20px", padding: "36px", width: "100%", maxWidth: "460px", boxShadow: "0 20px 60px rgba(0,0,0,0.15)" },
  confirmModal: { backgroundColor: "#fff", borderRadius: "20px", padding: "36px", width: "100%", maxWidth: "380px", boxShadow: "0 20px 60px rgba(0,0,0,0.15)", textAlign: "center" },
  confirmIcon: { width: "56px", height: "56px", borderRadius: "50%", backgroundColor: "#fee2e2", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" },
  confirmTitle: { fontFamily: "'Playfair Display', serif", fontSize: "1.25rem", fontWeight: 700, color: "#1b1c1c", marginBottom: "8px" },
  confirmText: { color: "#7b757e", fontSize: "0.875rem", marginBottom: "24px" },
  modalTitle: { fontFamily: "'Playfair Display', serif", fontSize: "1.5rem", fontWeight: 700, color: "#1b1c1c", marginBottom: "24px" },
  formGroup: { marginBottom: "16px" },
  label: { display: "block", fontSize: "0.8rem", fontWeight: 600, color: "#49454d", marginBottom: "6px" },
  input: { width: "100%", padding: "11px 14px", borderRadius: "10px", border: "1.5px solid #e0d8e8", fontSize: "0.875rem", outline: "none", boxSizing: "border-box", backgroundColor: "#FDFBF7" },
  modalBtns: { display: "flex", gap: "10px", marginTop: "24px" },
  saveBtn: { flex: 1, padding: "12px", borderRadius: "10px", border: "none", background: "linear-gradient(to right, #B8A4D4, #F4C4D8)", color: "#fff", fontWeight: 600, cursor: "pointer" },
  cancelBtn: { flex: 1, padding: "12px", borderRadius: "10px", border: "1.5px solid #e0d8e8", backgroundColor: "#fff", color: "#49454d", fontWeight: 600, cursor: "pointer" },
  dangerBtn: { flex: 1, padding: "12px", borderRadius: "10px", border: "none", backgroundColor: "#dc2626", color: "#fff", fontWeight: 600, cursor: "pointer" },
};

const EMPTY = { nombre: "", descripcion: "", precio: "", duracion_minutos: "" };

export default function Servicios() {
  const [servicios, setServicios] = useState([]);
  const [modal, setModal] = useState(false);
  const [confirmando, setConfirmando] = useState(null);
  const [editando, setEditando] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [loading, setLoading] = useState(false);
  const toast = useToast();

  const cargar = async () => { const { data } = await api.get("/admin/servicios"); setServicios(data); };
  useEffect(() => { cargar(); }, []);

  const abrirNuevo = () => { setEditando(null); setForm(EMPTY); setModal(true); };
  const abrirEditar = (sv) => { setEditando(sv); setForm({ nombre: sv.nombre, descripcion: sv.descripcion || "", precio: sv.precio, duracion_minutos: sv.duracion_minutos }); setModal(true); };

  const guardar = async (e) => {
    e.preventDefault(); setLoading(true);
    try {
      if (editando) await api.put(`/admin/servicios/${editando.id}`, form);
      else await api.post("/admin/servicios", form);
      setModal(false); cargar();
    } catch (err) { toast.show(err.response?.data?.error || "Error"); }
    finally { setLoading(false); }
  };

  const toggleActivo = async (sv) => {
    try { await api.put(`/admin/servicios/${sv.id}`, { activo: !sv.activo }); cargar(); }
    catch (err) { toast.show(err.response?.data?.error || "Error al cambiar estado"); }
  };

  const eliminar = async () => {
    if (!confirmando) return;
    try {
      await api.delete(`/admin/servicios/${confirmando.id}`);
      setConfirmando(null); cargar();
    } catch (err) {
      toast.show(err.response?.data?.error || "Error al eliminar");
      setConfirmando(null);
    }
  };

  return (
    <AdminLayout>
      <div style={s.header}>
        <div>
          <h1 style={s.title}>Catálogo de Servicios</h1>
          <p style={s.subtitle}>Administra y actualiza la oferta de servicios, precios y detalles para tus clientas.</p>
        </div>
        <button style={s.newBtn} onClick={abrirNuevo}><Plus size={16} /> Nuevo servicio</button>
      </div>

      <div style={s.grid}>
        {servicios.map(sv => (
          <div key={sv.id} style={s.card}>
            <div style={s.cardTop}>
              <span style={s.badge(sv.activo)}>{sv.activo ? "Activo" : "Inactivo"}</span>
              <span style={s.price}>Q{Number(sv.precio).toFixed(0)}</span>
            </div>
            <div style={s.name}>{sv.nombre}</div>
            <div style={s.desc}>{sv.descripcion || "Sin descripción"}</div>
            <div style={s.dur}><Clock size={13} /> {sv.duracion_minutos} min</div>
            <div style={s.cardBtns}>
              <button style={s.editBtn} onClick={() => abrirEditar(sv)}><Pencil size={13} /> Editar</button>
              <button style={s.deleteBtn} onClick={() => setConfirmando(sv)}><Trash2 size={13} /> Eliminar</button>
              <button style={s.toggleBtn(sv.activo)} onClick={() => toggleActivo(sv)}>
                {sv.activo ? <><ToggleLeft size={14}/> Desactivar</> : <><ToggleRight size={14}/> Activar</>}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Modal crear/editar */}
      {modal && (
        <div style={s.overlay} onClick={() => setModal(false)}>
          <div style={s.modal} onClick={e => e.stopPropagation()}>
            <h2 style={s.modalTitle}>{editando ? "Editar servicio" : "Nuevo servicio"}</h2>
            <form onSubmit={guardar}>
              <div style={s.formGroup}><label style={s.label}>Nombre del servicio</label><input style={s.input} value={form.nombre} onChange={e => setForm({...form, nombre: e.target.value})} required /></div>
              <div style={s.formGroup}><label style={s.label}>Descripción</label><textarea style={{...s.input, height:"80px", resize:"none"}} value={form.descripcion} onChange={e => setForm({...form, descripcion: e.target.value})} /></div>
              <div style={{display:"flex", gap:"12px"}}>
                <div style={{...s.formGroup, flex:1}}><label style={s.label}>Precio (Q)</label><input type="number" min="0" style={s.input} value={form.precio} onChange={e => setForm({...form, precio: e.target.value})} required /></div>
                <div style={{...s.formGroup, flex:1}}><label style={s.label}>Duración (min)</label><input type="number" min="1" style={s.input} value={form.duracion_minutos} onChange={e => setForm({...form, duracion_minutos: e.target.value})} required /></div>
              </div>
              <div style={s.modalBtns}>
                <button type="button" style={s.cancelBtn} onClick={() => setModal(false)}>Cancelar</button>
                <button type="submit" style={s.saveBtn} disabled={loading}>{loading ? "Guardando..." : "Guardar"}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal confirmación eliminar */}
      {confirmando && (
        <div style={s.overlay} onClick={() => setConfirmando(null)}>
          <div style={s.confirmModal} onClick={e => e.stopPropagation()}>
            <div style={s.confirmIcon}><Trash2 size={24} color="#dc2626" /></div>
            <h3 style={s.confirmTitle}>¿Eliminar servicio?</h3>
            <p style={s.confirmText}>Estás a punto de eliminar <strong>{confirmando.nombre}</strong>. Esta acción no se puede deshacer.</p>
            <div style={s.modalBtns}>
              <button style={s.cancelBtn} onClick={() => setConfirmando(null)}>Cancelar</button>
              <button style={s.dangerBtn} onClick={eliminar}>Sí, eliminar</button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
