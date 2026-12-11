const mongoose = require('mongoose');
const Event = require('../models/Event');
const { inicioDeHoy } = require('../utils/fechas');

const conCupos = (e) => ({
  id: String(e._id),
  titulo: e.titulo,
  descripcion: e.descripcion,
  fecha: e.fecha,
  capacidad: e.capacidad,
  reservas: e.reservas,
  cuposRestantes: e.capacidad - e.reservas,
});

// Devuelve { datos } o { error }
function validar(body = {}) {
  const { titulo, descripcion, fecha, capacidad } = body;
  if (typeof titulo !== 'string' || !titulo.trim()) return { error: 'El título es obligatorio' };
  if (typeof descripcion !== 'string' || !descripcion.trim()) return { error: 'La descripción es obligatoria' };
  if (!Number.isInteger(capacidad) || capacidad < 1) return { error: 'La capacidad debe ser un entero mayor que 0' };
  if (typeof fecha !== 'string' || Number.isNaN(Date.parse(fecha))) return { error: 'La fecha no es válida' };
  return { datos: { titulo: titulo.trim(), descripcion: descripcion.trim(), fecha: new Date(fecha), capacidad } };
}

async function listar(req, res) {
  const filtro = req.user.rol === 'admin' ? {} : { fecha: { $gte: inicioDeHoy() } };
  const eventos = await Event.find(filtro).sort({ fecha: 1 });
  res.json(eventos.map(conCupos));
}

async function crear(req, res) {
  const { datos, error } = validar(req.body);
  if (error) return res.status(400).json({ message: error });
  if (datos.fecha < inicioDeHoy()) return res.status(400).json({ message: 'La fecha no puede estar en el pasado' });

  const evento = await Event.create(datos);
  res.status(201).json(conCupos(evento));
}

async function actualizar(req, res) {
  const { id } = req.params;
  const actual = mongoose.isValidObjectId(id) && (await Event.findById(id));
  if (!actual) return res.status(404).json({ message: 'Evento no encontrado' });

  const { datos, error } = validar(req.body);
  if (error) return res.status(400).json({ message: error });
  const cambiaFecha = datos.fecha.getTime() !== actual.fecha.getTime();
  if (cambiaFecha && datos.fecha < inicioDeHoy()) {
    return res.status(400).json({ message: 'La fecha no puede estar en el pasado' });
  }

  // La condición sobre "reservas" evita bajar la capacidad aunque alguien reserve al mismo tiempo.
  const evento = await Event.findOneAndUpdate(
    { _id: id, reservas: { $lte: datos.capacidad } },
    datos,
    { returnDocument: 'after' }
  );
  if (!evento) return res.status(400).json({ message: 'La capacidad no puede ser menor que las reservas actuales' });
  res.json(conCupos(evento));
}

module.exports = { listar, crear, actualizar };
