const mongoose = require('mongoose');

const reservationSchema = new mongoose.Schema(
  {
    evento: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
    cliente: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

// Un cliente solo puede tener una reserva por evento
reservationSchema.index({ evento: 1, cliente: 1 }, { unique: true });

module.exports = mongoose.model('Reservation', reservationSchema);
