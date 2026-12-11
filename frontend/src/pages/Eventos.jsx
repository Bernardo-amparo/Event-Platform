import { useEffect, useState } from 'react';
import { api } from '../api.js';

const formato = (f) => new Date(f).toLocaleDateString('es-DO', { timeZone: 'UTC' });

export default function Eventos() {
  const [eventos, setEventos] = useState(null);
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');

  const cargar = () => api('/events').then(setEventos).catch((e) => setError(e.message));
  useEffect(() => { cargar(); }, []);

  async function reservar(eventoId) {
    setError('');
    setMensaje('');
    try {
      await api('/reservations', { method: 'POST', body: { eventoId } });
      setMensaje('Reserva creada');
    } catch (err) {
      setError(err.message);
    }
    cargar();
  }

  if (!eventos) return error ? <p className="error">{error}</p> : <p>Cargando...</p>;

  return (
    <>
      <h2>Eventos disponibles</h2>
      {error && <p className="error">{error}</p>}
      {mensaje && <p className="ok">{mensaje}</p>}
      {eventos.length === 0 && <p>No hay eventos disponibles.</p>}
      {eventos.map((ev) => (
        <div className="card" key={ev.id}>
          <h3>{ev.titulo}</h3>
          <p>{formato(ev.fecha)} — {ev.descripcion}</p>
          <p>{ev.cuposRestantes > 0 ? `Cupos restantes: ${ev.cuposRestantes}` : 'Agotado'}</p>
          <button disabled={ev.cuposRestantes === 0} onClick={() => reservar(ev.id)}>Reservar</button>
        </div>
      ))}
    </>
  );
}
