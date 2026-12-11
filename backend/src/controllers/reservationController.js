const mongoose = require('mongoose');
const Event = require('../models/Event');
const Reservation = require('../models/Reservation');
const { inicioDeHoy } = require('../utils/fechas');

const DUPLICADA = 'Ya tienes una reserva en este evento';

async function reservar(req, res) {
  const { eventoId } = req.body || {};
  const evento = mongoose.isValidObjectId(eventoId) && (await Event.findById(eventoId));
  if (!evento) return res.status(404).json({ message: 'Evento no encontrado' });
  if (evento.fecha < inicioDeHoy()) return res.status(400).json({ message: 'El evento ya pasó' });

  const datos = { evento: eventoId, cliente: req.user.id };
  if (await Reservation.exists(datos)) return res.status(409).json({ message: DUPLICADA });

  // Operación atómica: solo suma un cupo si todavía hay espacio
  const conCupo = await Event.findOneAndUpdate(
    { _id: eventoId, $expr: { $lt: ['$reservas', '$capacidad'] } },
    { $inc: { reservas: 1 } },
    { returnDocument: 'after' }
  );
  if (!conCupo) return res.status(409).json({ message: 'Evento sin cupos disponibles' });

  try {
    const reserva = await Reservation.create(datos);
    res.status(201).json({ id: reserva.id, eventoId });
  } catch (err) {
    // Si la reserva no se guardó, se devuelve el cupo
    await Event.updateOne({ _id: eventoId }, { $inc: { reservas: -1 } });
    if (err.code === 11000) return res.status(409).json({ message: DUPLICADA });
    throw err;
  }
}

async function misReservas(req, res) {
  const reservas = await Reservation.find({ cliente: req.user.id }).populate('evento');
  res.json(
    reservas.map((r) => ({
      id: r.id,
      evento: {
        id: r.evento.id,
        titulo: r.evento.titulo,
        descripcion: r.evento.descripcion,
        fecha: r.evento.fecha,
      },
    }))
  );
}

async function cancelar(req, res) {
  const { id } = req.params;
  const reserva = mongoose.isValidObjectId(id) && (await Reservation.findById(id));
  if (!reserva) return res.status(404).json({ message: 'Reserva no encontrada' });
  if (String(reserva.cliente) !== req.user.id) {
    return res.status(403).json({ message: 'No puedes cancelar la reserva de otro cliente' });
  }

  // Solo libera el cupo la petición que realmente borra la reserva
  const borrada = await Reservation.findOneAndDelete({ _id: id });
  if (!borrada) return res.status(404).json({ message: 'Reserva no encontrada' });

  await Event.updateOne({ _id: borrada.evento }, { $inc: { reservas: -1 } });
  res.json({ message: 'Reserva cancelada' });
}

module.exports = { reservar, misReservas, cancelar };
