import { useEffect, useState } from 'react';
import { api } from '../api.js';

const formato = (f) => new Date(f).toLocaleDateString('es-DO', { timeZone: 'UTC' });

export default function MisReservas() {
  const [reservas, setReservas] = useState(null);
  const [error, setError] = useState('');

  const cargar = () => api('/reservations/me').then(setReservas).catch((e) => setError(e.message));
  useEffect(() => { cargar(); }, []);

  async function cancelar(id) {
    if (!window.confirm('¿Cancelar esta reserva?')) return;
    setError('');
    try {
      await api(`/reservations/${id}`, { method: 'DELETE' });
    } catch (err) {
      setError(err.message);
    }
    cargar();
  }

  if (!reservas) return error ? <p className="error">{error}</p> : <p>Cargando...</p>;

  return (
    <>
      <h2>Mis reservas</h2>
      {error && <p className="error">{error}</p>}
      {reservas.length === 0 && <p>Todavía no tienes reservas.</p>}
      {reservas.map((r) => (
        <div className="card" key={r.id}>
          <h3>{r.evento.titulo}</h3>
          <p>{formato(r.evento.fecha)} — {r.evento.descripcion}</p>
          <button onClick={() => cancelar(r.id)}>Cancelar reserva</button>
        </div>
      ))}
    </>
  );
}
