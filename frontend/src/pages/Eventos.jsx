import { useEffect, useState } from 'react';
import { api } from '../api.js';

const formato = (f) => new Date(f).toLocaleDateString('es-DO', { timeZone: 'UTC' });

export default function Eventos() {
  const [eventos, setEventos] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/events').then(setEventos).catch((e) => setError(e.message));
  }, []);

  if (error) return <p className="error">{error}</p>;
  if (!eventos) return <p>Cargando...</p>;

  return (
    <>
      <h2>Eventos disponibles</h2>
      {eventos.length === 0 && <p>No hay eventos disponibles.</p>}
      {eventos.map((ev) => (
        <div className="card" key={ev.id}>
          <h3>{ev.titulo}</h3>
          <p>{formato(ev.fecha)} — {ev.descripcion}</p>
          <p>{ev.cuposRestantes > 0 ? `Cupos restantes: ${ev.cuposRestantes}` : 'Agotado'}</p>
        </div>
      ))}
    </>
  );
}
