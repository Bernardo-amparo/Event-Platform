import { Link, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { cerrarSesion, getSesion } from './api.js';
import Login from './pages/Login.jsx';
import Eventos from './pages/Eventos.jsx';
import Admin from './pages/Admin.jsx';
import MisReservas from './pages/MisReservas.jsx';

// Ruta protegida: sin sesión va al login; con otro rol, a su propia vista.
function Protegida({ rol, children }) {
  const sesion = getSesion();
  if (!sesion) return <Navigate to="/login" replace />;
  if (sesion.usuario.rol !== rol) {
    return <Navigate to={sesion.usuario.rol === 'admin' ? '/admin' : '/eventos'} replace />;
  }
  return children;
}

export default function App() {
  useLocation(); // vuelve a leer la sesión al cambiar de página
  const navigate = useNavigate();
  const sesion = getSesion();

  function salir() {
    cerrarSesion();
    navigate('/login');
  }

  return (
    <>
      {sesion && (
        <nav>
          <strong>Event</strong>
          {sesion.usuario.rol === 'cliente' && (
            <>
              <Link to="/eventos">Eventos</Link>
              <Link to="/mis-reservas">Mis reservas</Link>
            </>
          )}
          <span>{sesion.usuario.nombre}</span>
          <button className="secundario" onClick={salir}>Cerrar sesión</button>
        </nav>
      )}
      <main>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/admin" element={<Protegida rol="admin"><Admin /></Protegida>} />
          <Route path="/eventos" element={<Protegida rol="cliente"><Eventos /></Protegida>} />
          <Route path="/mis-reservas" element={<Protegida rol="cliente"><MisReservas /></Protegida>} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </main>
    </>
  );
}
