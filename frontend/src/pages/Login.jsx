import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { api, getSesion, guardarSesion } from '../api.js';

const inicio = (rol) => (rol === 'admin' ? '/admin' : '/eventos');

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const sesion = getSesion();

  if (sesion) return <Navigate to={inicio(sesion.usuario.rol)} replace />;

  async function entrar(e) {
    e.preventDefault();
    setError('');
    try {
      const data = await api('/auth/login', { method: 'POST', body: { email, password } });
      guardarSesion(data);
      navigate(inicio(data.usuario.rol));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <form className="card" onSubmit={entrar}>
      <h2>Iniciar sesión</h2>
      <label>Correo<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></label>
      <label>Contraseña<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required /></label>
      {error && <p className="error">{error}</p>}
      <button>Entrar</button>
    </form>
  );
}
