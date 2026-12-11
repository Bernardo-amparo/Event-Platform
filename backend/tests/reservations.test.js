process.env.JWT_SECRET = 'secreto-de-pruebas';
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const request = require('supertest');
const app = require('../src/app');
const Event = require('../src/models/Event');
const Reservation = require('../src/models/Reservation');
const { startDB, stopDB } = require('./helpers/db');

const nuevoCliente = () => {
  const id = String(new mongoose.Types.ObjectId());
  return { Authorization: `Bearer ${jwt.sign({ id, rol: 'cliente' }, process.env.JWT_SECRET)}` };
};
const crearEvento = (capacidad) =>
  Event.create({ titulo: 'Feria', descripcion: 'Demo', fecha: new Date(Date.now() + 86400000 * 10), capacidad });
const reservar = (quien, evento) =>
  request(app).post('/api/reservations').set(quien).send({ eventoId: evento.id });
const ocupadas = async (evento) => (await Event.findById(evento.id)).reservas;

beforeAll(async () => {
  await startDB();
  await Reservation.init(); // crea el índice único
});
afterAll(stopDB);
beforeEach(async () => {
  await Event.deleteMany({});
  await Reservation.deleteMany({});
});

describe('EP-03: reservas', () => {
  it('CP-12: reservar descuenta un cupo', async () => {
    const evento = await crearEvento(2);
    const res = await reservar(nuevoCliente(), evento);
    expect(res.status).toBe(201);
    expect(await ocupadas(evento)).toBe(1);
  });

  it('CP-13: evento lleno responde 409', async () => {
    const evento = await crearEvento(1);
    await reservar(nuevoCliente(), evento);
    const res = await reservar(nuevoCliente(), evento);
    expect(res.status).toBe(409);
    expect(res.body.message).toBe('Evento sin cupos disponibles');
    expect(await Reservation.countDocuments()).toBe(1);
  });

  it('CP-14: reserva duplicada responde 409 y no descuenta', async () => {
    const evento = await crearEvento(5);
    const ana = nuevoCliente();
    await reservar(ana, evento);
    const res = await reservar(ana, evento);
    expect(res.status).toBe(409);
    expect(res.body.message).toBe('Ya tienes una reserva en este evento');
    expect(await ocupadas(evento)).toBe(1);
  });

  it('CP-14: dos peticiones iguales a la vez crean una sola reserva', async () => {
    const evento = await crearEvento(5);
    const ana = nuevoCliente();
    const res = await Promise.all([reservar(ana, evento), reservar(ana, evento)]);
    expect(res.map((r) => r.status).sort()).toEqual([201, 409]);
    expect(await ocupadas(evento)).toBe(1);
  });

  it('CP-15: reservas simultáneas no superan la capacidad', async () => {
    const evento = await crearEvento(3);
    const res = await Promise.all(Array.from({ length: 10 }, () => reservar(nuevoCliente(), evento)));
    expect(res.filter((r) => r.status === 201)).toHaveLength(3);
    expect(await ocupadas(evento)).toBe(3);
    expect(await Reservation.countDocuments()).toBe(3);
  });

  it('CP-16: consulto solo mis reservas', async () => {
    const evento = await crearEvento(5);
    const ana = nuevoCliente();
    await reservar(ana, evento);
    await reservar(nuevoCliente(), evento);
    const res = await request(app).get('/api/reservations/me').set(ana);
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0].evento.titulo).toBe('Feria');
  });

  it('CP-17: cancelar libera el cupo y permite volver a reservar', async () => {
    const evento = await crearEvento(1);
    const ana = nuevoCliente();
    const { body } = await reservar(ana, evento);
    const res = await request(app).delete(`/api/reservations/${body.id}`).set(ana);
    expect(res.status).toBe(200);
    expect(await ocupadas(evento)).toBe(0);
    expect((await reservar(ana, evento)).status).toBe(201);
  });

  it('CP-18: cancelar una reserva ajena responde 403', async () => {
    const evento = await crearEvento(1);
    const { body } = await reservar(nuevoCliente(), evento);
    const res = await request(app).delete(`/api/reservations/${body.id}`).set(nuevoCliente());
    expect(res.status).toBe(403);
    expect(await ocupadas(evento)).toBe(1);
  });
});
