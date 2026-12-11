import { useEffect, useState } from 'react';
import { api } from '../api.js';

const vacio = { titulo: '', descripcion: '', fecha: '', capacidad: '' };
const formato = (f) => new Date(f).toLocaleDateString('es-DO', { timeZone: 'UTC' });

export default function Admin() {
  const [eventos, setEventos] = useState([]);
  const [form, setForm] = useState(vacio);
  const [editando, setEditando] = useState(null);
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');

  const cargar = () => api('/events').then(setEventos).catch((e) => setError(e.message));
  useEffect(() => { cargar(); }, []);

  const cambiar = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  function limpiar() {
    setForm(vacio);
    setEditando(null);
  }

  function editar(ev) {
    setEditando(ev.id);
    setForm({ titulo: ev.titulo, descripcion: ev.descripcion, fecha: ev.fecha.slice(0, 10), capacidad: ev.capacidad });
    window.scrollTo(0, 0);
  }

  async function guardar(e) {
    e.preventDefault();
    setError('');
    setMensaje('');
    try {
      await api(editando ? `/events/${editando}` : '/events', {
        method: editando ? 'PUT' : 'POST',
        body: { ...form, capacidad: Number(form.capacidad) },
      });
      setMensaje(editando ? 'Evento actualizado' : 'Evento creado');
      limpiar();
      cargar();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <>
      <form className="card" onSubmit={guardar}>
        <h2>{editando ? 'Editar evento' : 'Crear evento'}</h2>
        <label>Título<input name="titulo" value={form.titulo} onChange={cambiar} required /></label>
        <label>Descripción<textarea name="descripcion" value={form.descripcion} onChange={cambiar} required /></label>
        <label>Fecha<input type="date" name="fecha" value={form.fecha} onChange={cambiar} required /></label>
        <label>Capacidad<input type="number" min="1" name="capacidad" value={form.capacidad} onChange={cambiar} required /></label>
        {error && <p className="error">{error}</p>}
        {mensaje && <p className="ok">{mensaje}</p>}
        <button>Guardar</button>
        {editando && <button type="button" className="secundario" onClick={limpiar}>Cancelar</button>}
      </form>

      <h2>Ocupación</h2>
      {eventos.map((ev) => (
        <div className="card" key={ev.id}>
          <h3>{ev.titulo}</h3>
          <p>{formato(ev.fecha)} · Capacidad: {ev.capacidad} · Reservas: {ev.reservas} · Cupos restantes: {ev.cuposRestantes}</p>
          <button onClick={() => editar(ev)}>Editar</button>
        </div>
      ))}
    </>
  );
}
