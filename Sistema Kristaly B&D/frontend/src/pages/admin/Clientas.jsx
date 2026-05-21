import { useState, useEffect } from "react";
import { Search, UserPlus, Pencil, Trash2, ToggleLeft, ToggleRight } from "lucide-react";
import AdminLayout from "../../components/AdminLayout";
import { useToast } from "../../context/ToastContext";
import api from "../../lib/api";

const s = {
  header: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "28px" },
  title: { fontFamily: "'Playfair Display', serif", fontSize: "2rem", fontWeight: 700, color: "#1b1c1c", margin: 0 },
  subtitle: { color: "#7b757e", fontSize: "0.875rem", marginTop: "4px" },
  newBtn: { display: "flex", alignItems: "center", gap: "8px", padding: "10px 20px", borderRadius: "12px", border: "none", background: "linear-gradient(to right, #B8A4D4, #F4C4D8)", color: "#fff", fontWeight: 600, fontSize: "0.875rem", cursor: "pointer", boxShadow: "0 4px 12px rgba(184,164,212,0.35)" },
  toolbar: { display: "flex", gap: "12px", alignItems: "center", marginBottom: "20px" },
  searchWrap: { position: "relative", flex: 1, maxWidth: "320px" },
  searchIcon: { position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: "#7b757e", display: "flex" },
  searchInput: { width: "100%", paddingLeft: "38px", paddingRight: "12px", paddingTop: "10px", paddingBottom: "10px", borderRadius: "10px", border: "1.5px solid #e0d8e8", backgroundColor: "#fff", fontSize: "0.875rem", outline: "none", boxSizing: "border-box" },
  filterBtn: (active) => ({ padding: "7px 16px", borderRadius: "20px", border: "none", cursor: "pointer", fontSize: "0.8rem", fontWeight: 500, backgroundColor: active ? "#685681" : "#f0eded", color: active ? "#fff" : "#49454d", transition: "all 0.15s" }),
  table: { width: "100%", borderCollapse: "collapse", backgroundColor: "#fff", borderRadius: "14px", overflow: "hidden", boxShadow: "0 2px 16px rgba(0,0,0,0.07)" },
  th: { padding: "14px 16px", textAlign: "left", fontSize: "0.78rem", fontWeight: 600, color: "#7b757e", backgroundColor: "#faf8fc", borderBottom: "1px solid #f0eded", textTransform: "uppercase", letterSpacing: "0.04em" },
  td: { padding: "14px 16px", fontSize: "0.875rem", color: "#1b1c1c", borderBottom: "1px solid #f8f6fa" },
  avatar: { width: "36px", height: "36px", borderRadius: "50%", background: "linear-gradient(135deg, #B8A4D4, #F4C4D8)", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: 700, fontSize: "0.875rem" },
  badge: (estado) => {
    const map = { VIP: ["#ecdcff","#685681"], Activa: ["#dcfce7","#16a34a"], Inactiva: ["#f0eded","#7b757e"], "En riesgo": ["#fff7ed","#ea580c"] };
    const [bg, color] = map[estado] || ["#f0eded","#49454d"];
    return { display: "inline-block", padding: "3px 10px", borderRadius: "20px", fontSize: "0.75rem", fontWeight: 600, backgroundColor: bg, color };
  },
  toggleActivoBtn: (activo) => ({ display: "flex", alignItems: "center", gap: "5px", background: "none", border: `1.5px solid ${activo ? "#fca5a5" : "#86efac"}`, borderRadius: "8px", padding: "6px 10px", cursor: "pointer", color: activo ? "#dc2626" : "#16a34a", fontSize: "0.8rem", fontWeight: 500 }),
  actionBtns: { display: "flex", gap: "6px" },
  editBtn: { display: "flex", alignItems: "center", gap: "5px", background: "none", border: "1.5px solid #e0d8e8", borderRadius: "8px", padding: "6px 10px", cursor: "pointer", color: "#685681", fontSize: "0.8rem", fontWeight: 500 },
  deleteBtn: { display: "flex", alignItems: "center", gap: "5px", background: "none", border: "1.5px solid #fca5a5", borderRadius: "8px", padding: "6px 10px", cursor: "pointer", color: "#dc2626", fontSize: "0.8rem", fontWeight: 500 },
  overlay: { position: "fixed", inset: 0, backgroundColor: "rgba(0,0,0,0.4)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 200 },
  modal: { backgroundColor: "#fff", borderRadius: "20px", padding: "36px", width: "100%", maxWidth: "460px", boxShadow: "0 20px 60px rgba(0,0,0,0.15)" },
  modalTitle: { fontFamily: "'Playfair Display', serif", fontSize: "1.5rem", fontWeight: 700, color: "#1b1c1c", marginBottom: "24px" },
  confirmModal: { backgroundColor: "#fff", borderRadius: "20px", padding: "36px", width: "100%", maxWidth: "380px", boxShadow: "0 20px 60px rgba(0,0,0,0.15)", textAlign: "center" },
  confirmIcon: { width: "56px", height: "56px", borderRadius: "50%", backgroundColor: "#fee2e2", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" },
  confirmTitle: { fontFamily: "'Playfair Display', serif", fontSize: "1.25rem", fontWeight: 700, color: "#1b1c1c", marginBottom: "8px" },
  confirmText: { color: "#7b757e", fontSize: "0.875rem", marginBottom: "24px" },
  formGroup: { marginBottom: "16px" },
  label: { display: "block", fontSize: "0.8rem", fontWeight: 600, color: "#49454d", marginBottom: "6px" },
  input: { width: "100%", padding: "11px 14px", borderRadius: "10px", border: "1.5px solid #e0d8e8", fontSize: "0.875rem", outline: "none", boxSizing: "border-box", backgroundColor: "#FDFBF7" },
  hint: { fontSize: "0.75rem", color: "#7b757e", marginTop: "4px" },
  divider: { border: "none", borderTop: "1px dashed #e0d8e8", margin: "20px 0" },
  modalBtns: { display: "flex", gap: "10px", marginTop: "24px" },
  saveBtn: { flex: 1, padding: "12px", borderRadius: "10px", border: "none", background: "linear-gradient(to right, #B8A4D4, #F4C4D8)", color: "#fff", fontWeight: 600, cursor: "pointer" },
  cancelBtn: { flex: 1, padding: "12px", borderRadius: "10px", border: "1.5px solid #e0d8e8", backgroundColor: "#fff", color: "#49454d", fontWeight: 600, cursor: "pointer" },
  dangerBtn: { flex: 1, padding: "12px", borderRadius: "10px", border: "none", backgroundColor: "#dc2626", color: "#fff", fontWeight: 600, cursor: "pointer" },
};

const FILTROS = ["Todas", "Activas", "Inactivas"];
function getEstado(c) {
  if (!c.activo) return "Inactiva";
  if (c.puntos >= 500) return "VIP";
  return "Activa";
}

export default function Clientas() {
  const [clientas, setClientas] = useState([]);
  const [filtro, setFiltro] = useState("Todas");
  const [busqueda, setBusqueda] = useState("");
  const [modal, setModal] = useState(false);
  const [confirmando, setConfirmando] = useState(null);
  const [editando, setEditando] = useState(null);
  const [form, setForm] = useState({ nombre: "", email: "", password: "", telefono: "", nuevaPassword: "" });
  const [loading, setLoading] = useState(false);
  const toast = useToast();

  const cargar = async () => { const { data } = await api.get("/admin/clientas"); setClientas(data); };
  useEffect(() => { cargar(); }, []);

  const clientasFiltradas = clientas.filter(c => {
    const matchFiltro = filtro === "Todas"
      || (filtro === "Activas" && c.activo)
      || (filtro === "Inactivas" && !c.activo);
    const matchBusqueda = c.nombre.toLowerCase().includes(busqueda.toLowerCase()) || c.telefono?.includes(busqueda);
    return matchFiltro && matchBusqueda;
  });

  const toggleActivo = async (c) => {
    try {
      await api.put(`/admin/clientas/${c.id}`, { activo: !c.activo });
      toast.show(`${c.nombre} ${!c.activo ? "activada" : "desactivada"} correctamente`, "success");
      cargar();
    } catch (err) {
      toast.show(err.response?.data?.error || "Error al cambiar estado");
    }
  };

  const abrirNueva = () => { setEditando(null); setForm({ nombre: "", email: "", password: "", telefono: "", nuevaPassword: "" }); setModal(true); };
  const abrirEditar = (c) => { setEditando(c); setForm({ nombre: c.nombre, email: c.email, telefono: c.telefono || "", password: "", nuevaPassword: "" }); setModal(true); };
  const abrirConfirmar = (c) => setConfirmando(c);

  const guardar = async (e) => {
    e.preventDefault(); setLoading(true);
    try {
      if (editando) {
        const body = { nombre: form.nombre, telefono: form.telefono };
        if (form.nuevaPassword.trim()) body.password = form.nuevaPassword;
        await api.put(`/admin/clientas/${editando.id}`, body);
      } else {
        await api.post("/admin/clientas", { nombre: form.nombre, email: form.email, password: form.password, telefono: form.telefono });
      }
      setModal(false); cargar();
    } catch (err) { toast.show(err.response?.data?.error || "Error al guardar"); }
    finally { setLoading(false); }
  };

  const eliminar = async () => {
    if (!confirmando) return;
    try {
      await api.delete(`/admin/clientas/${confirmando.id}`);
      setConfirmando(null); cargar();
    } catch (err) { toast.show(err.response?.data?.error || "Error al eliminar"); setConfirmando(null); }
  };

  return (
    <AdminLayout>
      <div style={s.header}>
        <div>
          <h1 style={s.title}>Clientas</h1>
          <p style={s.subtitle}>Gestiona la información de tus clientas con un toque de elegancia.</p>
        </div>
        <button style={s.newBtn} onClick={abrirNueva}><UserPlus size={16} /> Nueva clienta</button>
      </div>

      <div style={s.toolbar}>
        <div style={s.searchWrap}>
          <span style={s.searchIcon}><Search size={16} /></span>
          <input style={s.searchInput} placeholder="Buscar por nombre o teléfono..." value={busqueda} onChange={e => setBusqueda(e.target.value)} />
        </div>
        {FILTROS.map(f => <button key={f} style={s.filterBtn(filtro === f)} onClick={() => setFiltro(f)}>{f}</button>)}
      </div>

      <table style={s.table}>
        <thead>
          <tr>{["Avatar","Nombre","Teléfono","Visitas","Puntos","Estado","Acciones"].map(h => <th key={h} style={s.th}>{h}</th>)}</tr>
        </thead>
        <tbody>
          {clientasFiltradas.map(c => (
            <tr key={c.id}>
              <td style={s.td}><div style={s.avatar}>{c.nombre[0]?.toUpperCase()}</div></td>
              <td style={s.td}><div style={{ fontWeight: 600 }}>{c.nombre}</div><div style={{ fontSize: "0.78rem", color: "#7b757e" }}>{c.email}</div></td>
              <td style={s.td}>{c.telefono || "—"}</td>
              <td style={s.td}>{c._count?.visitas ?? 0}</td>
              <td style={{ ...s.td, fontWeight: 700, color: "#685681" }}>{c.puntos}</td>
              <td style={s.td}><span style={s.badge(getEstado(c))}>{getEstado(c)}</span></td>
              <td style={s.td}>
                <div style={s.actionBtns}>
                  <button style={s.editBtn} onClick={() => abrirEditar(c)}><Pencil size={13} /> Editar</button>
                  <button style={s.toggleActivoBtn(c.activo)} onClick={() => toggleActivo(c)}>
                    {c.activo
                      ? <><ToggleRight size={14} /> Desactivar</>
                      : <><ToggleLeft size={14} /> Activar</>}
                  </button>
                  <button style={s.deleteBtn} onClick={() => abrirConfirmar(c)}><Trash2 size={13} /> Eliminar</button>
                </div>
              </td>
            </tr>
          ))}
          {clientasFiltradas.length === 0 && (
            <tr><td colSpan={7} style={{ ...s.td, textAlign: "center", color: "#7b757e", padding: "40px" }}>No hay clientas registradas</td></tr>
          )}
        </tbody>
      </table>

      {/* Modal crear/editar */}
      {modal && (
        <div style={s.overlay} onClick={() => setModal(false)}>
          <div style={s.modal} onClick={e => e.stopPropagation()}>
            <h2 style={s.modalTitle}>{editando ? "Editar clienta" : "Nueva clienta"}</h2>
            <form onSubmit={guardar}>
              <div style={s.formGroup}><label style={s.label}>Nombre completo</label><input style={s.input} value={form.nombre} onChange={e => setForm({...form, nombre: e.target.value})} required /></div>
              {!editando && <>
                <div style={s.formGroup}><label style={s.label}>Correo electrónico</label><input type="email" style={s.input} value={form.email} onChange={e => setForm({...form, email: e.target.value})} required /></div>
                <div style={s.formGroup}><label style={s.label}>Contraseña temporal</label><input type="password" style={s.input} value={form.password} onChange={e => setForm({...form, password: e.target.value})} required /></div>
              </>}
              <div style={s.formGroup}><label style={s.label}>Teléfono</label><input style={s.input} value={form.telefono} onChange={e => setForm({...form, telefono: e.target.value})} /></div>

              {editando && <>
                <hr style={s.divider} />
                <div style={s.formGroup}>
                  <label style={s.label}>Nueva contraseña</label>
                  <input type="password" style={s.input} placeholder="Dejar vacío para no cambiar" value={form.nuevaPassword} onChange={e => setForm({...form, nuevaPassword: e.target.value})} />
                  <p style={s.hint}>Mínimo 6 caracteres. Si lo dejas vacío, la contraseña no cambia.</p>
                </div>
              </>}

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
            <h3 style={s.confirmTitle}>¿Eliminar clienta?</h3>
            <p style={s.confirmText}>Estás a punto de eliminar a <strong>{confirmando.nombre}</strong>. Esta acción no se puede deshacer.</p>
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
