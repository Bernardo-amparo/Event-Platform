const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema(
  {
    titulo: { type: String, required: true, trim: true },
    descripcion: { type: String, required: true, trim: true },
    fecha: { type: Date, required: true },
    capacidad: {
      type: Number,
      required: true,
      min: 1,
      validate: { validator: Number.isInteger, message: 'La capacidad debe ser un entero' },
    },
    reservas: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Event', eventSchema);