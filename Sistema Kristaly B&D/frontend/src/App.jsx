import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import PrivateRoute from "./components/PrivateRoute";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import ClienteDashboard from "./pages/cliente/Dashboard";
import Agendar from "./pages/cliente/Agendar";
import MisCitas from "./pages/cliente/MisCitas";
import Perfil from "./pages/cliente/Perfil";
import Puntos from "./pages/cliente/Puntos";
import Recomendaciones from "./pages/cliente/Recomendaciones";
import Notificaciones from "./pages/cliente/Notificaciones";
import AdminDashboard from "./pages/admin/Dashboard";
import AdminCitas from "./pages/admin/Citas";
import Visitas from "./pages/admin/Visitas";
import Canjes from "./pages/admin/Canjes";
import Servicios from "./pages/admin/Servicios";
import Beneficios from "./pages/admin/Beneficios";
import Clientas from "./pages/admin/Clientas";
import Insights from "./pages/admin/Insights";
import Configuracion from "./pages/admin/Configuracion";
import AdminNotificaciones from "./pages/admin/Notificaciones";
import AdminPerfil from "./pages/admin/Perfil";

function HomeRedirect() {
  const { usuario } = useAuth();
  if (!usuario) return <Landing />;
  return <Navigate to={usuario.rol === "ADMIN" ? "/admin/dashboard" : "/cliente/dashboard"} replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomeRedirect />} />
        <Route path="/login" element={<Login />} />

        {/* Rutas clienta */}
        <Route path="/cliente/dashboard"      element={<PrivateRoute><ClienteDashboard /></PrivateRoute>} />
        <Route path="/cliente/agendar"        element={<PrivateRoute><Agendar /></PrivateRoute>} />
        <Route path="/cliente/mis-citas"      element={<PrivateRoute><MisCitas /></PrivateRoute>} />
        <Route path="/cliente/perfil"         element={<PrivateRoute><Perfil /></PrivateRoute>} />
        <Route path="/cliente/puntos"         element={<PrivateRoute><Puntos /></PrivateRoute>} />
        <Route path="/cliente/recomendaciones" element={<PrivateRoute><Recomendaciones /></PrivateRoute>} />
        <Route path="/cliente/notificaciones" element={<PrivateRoute><Notificaciones /></PrivateRoute>} />

        {/* Rutas admin */}
        <Route path="/admin/dashboard"    element={<PrivateRoute soloAdmin><AdminDashboard /></PrivateRoute>} />
        <Route path="/admin/citas"        element={<PrivateRoute soloAdmin><AdminCitas /></PrivateRoute>} />
        <Route path="/admin/visitas"      element={<PrivateRoute soloAdmin><Visitas /></PrivateRoute>} />
        <Route path="/admin/canjes"       element={<PrivateRoute soloAdmin><Canjes /></PrivateRoute>} />
        <Route path="/admin/servicios"    element={<PrivateRoute soloAdmin><Servicios /></PrivateRoute>} />
        <Route path="/admin/beneficios"   element={<PrivateRoute soloAdmin><Beneficios /></PrivateRoute>} />
        <Route path="/admin/clientas"     element={<PrivateRoute soloAdmin><Clientas /></PrivateRoute>} />
        <Route path="/admin/insights"         element={<PrivateRoute soloAdmin><Insights /></PrivateRoute>} />
        <Route path="/admin/notificaciones"   element={<PrivateRoute soloAdmin><AdminNotificaciones /></PrivateRoute>} />
        <Route path="/admin/configuracion" element={<PrivateRoute soloAdmin><Configuracion /></PrivateRoute>} />
        <Route path="/admin/perfil"        element={<PrivateRoute soloAdmin><AdminPerfil /></PrivateRoute>} />
      </Routes>
    </BrowserRouter>
  );
}
