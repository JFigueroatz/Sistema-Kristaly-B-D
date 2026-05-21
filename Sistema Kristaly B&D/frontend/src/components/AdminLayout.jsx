import { useNavigate, useLocation, Link } from "react-router-dom";
import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { Bell, LayoutDashboard, Calendar, Users, Scissors, Gift, BarChart2, LogOut, ClipboardList, Ticket, Settings } from "lucide-react";
import api, { API_BASE } from "../lib/api";

const navLinks = [
  { label: "Dashboard", path: "/admin/dashboard", icon: LayoutDashboard },
  { label: "Citas",     path: "/admin/citas",      icon: Calendar },
  { label: "Visitas",   path: "/admin/visitas",    icon: ClipboardList },
  { label: "Clientas",  path: "/admin/clientas",   icon: Users },
  { label: "Servicios", path: "/admin/servicios",  icon: Scissors },
  { label: "Beneficios",path: "/admin/beneficios", icon: Gift },
  { label: "Canjes",    path: "/admin/canjes",     icon: Ticket },
  { label: "Insights",       path: "/admin/insights",       icon: BarChart2 },
  { label: "Configuración",  path: "/admin/configuracion",  icon: Settings },
];

const s = {
  page: { minHeight: "100vh", backgroundColor: "#FCF9F8", fontFamily: "'Plus Jakarta Sans', sans-serif" },
  navbar: {
    display: "flex", alignItems: "center", justifyContent: "space-between",
    padding: "0 40px", height: "64px", backgroundColor: "#fff",
    borderBottom: "1px solid #f0eded", position: "sticky", top: 0, zIndex: 100,
    boxShadow: "0 1px 4px rgba(0,0,0,0.05)",
  },
  logo: { fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: "1.25rem", color: "#685681", textDecoration: "none" },
  navLinks: { display: "flex", gap: "4px", alignItems: "center" },
  navLink: (active) => ({
    display: "flex", alignItems: "center", gap: "6px",
    padding: "7px 14px", borderRadius: "10px", fontSize: "0.875rem", fontWeight: 500,
    color: active ? "#685681" : "#49454d",
    backgroundColor: active ? "#f3f0f8" : "transparent",
    textDecoration: "none", transition: "all 0.15s",
    borderBottom: active ? "2px solid #685681" : "2px solid transparent",
  }),
  navRight: { display: "flex", alignItems: "center", gap: "12px" },
  bellWrap: { position: "relative", display: "inline-flex", alignItems: "center", justifyContent: "center" },
  bellBtn: { background: "none", border: "none", cursor: "pointer", color: "#49454d", display: "flex", alignItems: "center", padding: "8px", borderRadius: "10px", textDecoration: "none" },
  bellBadge: { position: "absolute", top: "-4px", right: "-4px", minWidth: "18px", height: "18px", borderRadius: "999px", backgroundColor: "#ef4444", color: "#fff", fontSize: "0.65rem", fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", border: "2px solid #fff", padding: "0 4px", boxSizing: "border-box" },
  avatar: {
    width: "36px", height: "36px", borderRadius: "50%",
    background: "linear-gradient(135deg, #B8A4D4, #F4C4D8)",
    display: "flex", alignItems: "center", justifyContent: "center",
    color: "#fff", fontWeight: 700, fontSize: "0.875rem", cursor: "pointer",
  },
  logoutBtn: {
    display: "flex", alignItems: "center", gap: "6px",
    background: "none", border: "1px solid #e0d8e8", borderRadius: "10px",
    padding: "7px 14px", fontSize: "0.8rem", color: "#685681", cursor: "pointer", fontWeight: 500,
  },
  content: { padding: "40px", maxWidth: "1100px", margin: "0 auto" },
};

export default function AdminLayout({ children }) {
  const { usuario, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [noLeidas, setNoLeidas] = useState(0);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;

    const es = new EventSource(`${API_BASE}/api/admin/notificaciones/stream?token=${token}`);

    es.onmessage = (e) => {
      try { setNoLeidas(JSON.parse(e.data).no_leidas ?? 0); } catch {}
    };
    es.onerror = () => es.close();

    return () => es.close();
  }, []);

  const handleLogout = () => { logout(); navigate("/login"); };

  return (
    <div style={s.page}>
      <nav style={s.navbar}>
        <Link to="/admin/dashboard" style={s.logo}>KristalyB&D</Link>

        <div style={s.navLinks}>
          {navLinks.map(({ label, path, icon: Icon }) => (
            <Link key={path} to={path} style={s.navLink(location.pathname === path)}>
              <Icon size={15} />
              {label}
            </Link>
          ))}
        </div>

        <div style={s.navRight}>
          <div style={s.bellWrap}>
            <Link to="/admin/notificaciones" style={s.bellBtn} title="Notificaciones">
              <Bell size={18} />
            </Link>
            {noLeidas > 0 && (
              <span style={s.bellBadge}>{noLeidas > 99 ? "99+" : noLeidas}</span>
            )}
          </div>
          <Link to="/admin/perfil" style={{ ...s.avatar, textDecoration: "none" }}>{usuario?.nombre?.[0]?.toUpperCase() || "A"}</Link>
          <button style={s.logoutBtn} onClick={handleLogout}>
            <LogOut size={14} />
            Salir
          </button>
        </div>
      </nav>

      <main style={s.content}>{children}</main>
    </div>
  );
}
