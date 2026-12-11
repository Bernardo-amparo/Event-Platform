require('dotenv').config({ quiet: true });
const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const { connectDB } = require('../config/db');
const User = require('../models/User');
const Event = require('../models/Event');

const usuarios = [
  { nombre: 'Administrador', email: 'admin@event.com', password: 'Admin123!', rol: 'admin' },
  { nombre: 'Ana Pérez', email: 'ana@event.com', password: 'Cliente123!', rol: 'cliente' },
  { nombre: 'Luis Gómez', email: 'luis@event.com', password: 'Cliente123!', rol: 'cliente' },
  { nombre: 'María Díaz', email: 'maria@event.com', password: 'Cliente123!', rol: 'cliente' },
];

const enDias = (dias) => new Date(Date.now() + dias * 24 * 60 * 60 * 1000);

const eventos = [
  { titulo: 'Conferencia de React', descripcion: 'Charla sobre componentes y hooks.', fecha: enDias(30), capacidad: 50 },
  { titulo: 'Taller de Node.js', descripcion: 'Taller práctico de APIs con Express.', fecha: enDias(45), capacidad: 20 },
  { titulo: 'Mentoría individual', descripcion: 'Sesión con un solo cupo.', fecha: enDias(60), capacidad: 1 },
];

// $setOnInsert solo escribe cuando el documento no existe: repetir el seed no duplica ni pisa datos.
async function seed() {
  await User.init(); // asegura el índice único de email

  for (const { password, ...usuario } of usuarios) {
    const hash = await bcrypt.hash(password, 10);
    await User.updateOne(
      { email: usuario.email },
      { $setOnInsert: { ...usuario, password: hash } },
      { upsert: true }
    );
  }

  for (const evento of eventos) {
    await Event.updateOne({ titulo: evento.titulo }, { $setOnInsert: evento }, { upsert: true });
  }
}

if (require.main === module) {
  connectDB()
    .then(seed)
    .then(() => console.log('Seed completado'))
    .catch((err) => {
      console.error('Error en el seed:', err.message);
      process.exitCode = 1;
    })
    .finally(() => mongoose.disconnect());
}

module.exports = seed;
