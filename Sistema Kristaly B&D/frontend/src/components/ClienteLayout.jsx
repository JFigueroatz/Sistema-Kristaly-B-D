import { Link, useLocation, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { Bell, LogOut } from "lucide-react";
import api, { API_BASE } from "../lib/api";

const navLinks = [
  { label: "Inicio",          path: "/cliente/dashboard" },
  { label: "Citas",           path: "/cliente/mis-citas" },
  { label: "Agendar",         path: "/cliente/agendar" },
  { label: "Puntos",          path: "/cliente/puntos" },
  { label: "Recomendaciones", path: "/cliente/recomendaciones" },
];

const s = {
  page: { minHeight: "100vh", backgroundColor: "#FCF9F8", fontFamily: "'Plus Jakarta Sans', sans-serif" },
  navbar: {
    display: "flex", alignItems: "center", justifyContent: "space-between",
    padding: "0 40px", height: "64px", backgroundColor: "rgba(252,249,248,0.9)",
    borderBottom: "1px solid #f0eded", position: "sticky", top: 0, zIndex: 100,
    backdropFilter: "blur(8px)", boxShadow: "0 1px 4px rgba(0,0,0,0.05)",
  },
  logo: { fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: "1.25rem", color: "#685681", textDecoration: "none" },
  navLinks: { display: "flex", gap: "4px", alignItems: "center" },
  navLink: (active) => ({
    padding: "7px 14px", borderRadius: "10px", fontSize: "0.875rem", fontWeight: 500,
    color: active ? "#685681" : "#49454d",
    backgroundColor: active ? "#f3f0f8" : "transparent",
    textDecoration: "none", transition: "all 0.15s",
    borderBottom: active ? "2px solid #685681" : "2px solid transparent",
  }),
  navRight: { display: "flex", alignItems: "center", gap: "10px" },
  iconBtn: { background: "none", border: "none", cursor: "pointer", color: "#49454d", display: "flex", alignItems: "center", padding: "8px", borderRadius: "10px" },
  bellWrap: { position: "relative", display: "inline-flex", alignItems: "center", justifyContent: "center" },
  bellBadge: { position: "absolute", top: "-4px", right: "-4px", minWidth: "18px", height: "18px", borderRadius: "999px", backgroundColor: "#ef4444", color: "#fff", fontSize: "0.65rem", fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", border: "2px solid rgba(252,249,248,0.9)", padding: "0 4px", boxSizing: "border-box", pointerEvents: "none" },
  avatar: {
    width: "36px", height: "36px", borderRadius: "50%",
    background: "linear-gradient(135deg, #B8A4D4, #F4C4D8)",
    display: "flex", alignItems: "center", justifyContent: "center",
    color: "#fff", fontWeight: 700, fontSize: "0.875rem",
  },
  logoutBtn: {
    display: "flex", alignItems: "center", gap: "6px",
    background: "none", border: "1px solid #e0d8e8", borderRadius: "10px",
    padding: "7px 14px", fontSize: "0.8rem", color: "#685681", cursor: "pointer", fontWeight: 500,
  },
  content: { padding: "40px 24px", maxWidth: "860px", margin: "0 auto" },
};

export default function ClienteLayout({ children }) {
  const { usuario, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [noLeidas, setNoLeidas] = useState(0);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;

    const es = new EventSource(`${API_BASE}/api/cliente/notificaciones/stream?token=${token}`);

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
        <Link to="/cliente/dashboard" style={s.logo}>KristalyB&D</Link>
        <div style={s.navLinks}>
          {navLinks.map(({ label, path }) => (
            <Link key={path} to={path} style={s.navLink(location.pathname === path)}>{label}</Link>
          ))}
        </div>
        <div style={s.navRight}>
          <div style={s.bellWrap}>
            <Link to="/cliente/notificaciones" style={{ ...s.iconBtn, textDecoration: "none" }}><Bell size={18} /></Link>
            {noLeidas > 0 && <span style={s.bellBadge}>{noLeidas > 99 ? "99+" : noLeidas}</span>}
          </div>
          <Link to="/cliente/perfil" style={{ ...s.avatar, textDecoration: "none" }}>{usuario?.nombre?.[0]?.toUpperCase() || "C"}</Link>
          <button style={s.logoutBtn} onClick={handleLogout}><LogOut size={14} /> Salir</button>
        </div>
      </nav>
      <main style={s.content}>{children}</main>
    </div>
  );
}
