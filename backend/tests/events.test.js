process.env.JWT_SECRET = 'secreto-de-pruebas';
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const request = require('supertest');
const app = require('../src/app');
const Event = require('../src/models/Event');
const { startDB, stopDB } = require('./helpers/db');

const token = (rol) => jwt.sign({ id: String(new mongoose.Types.ObjectId()), rol }, process.env.JWT_SECRET);
const admin = { Authorization: `Bearer ${token('admin')}` };
const cliente = { Authorization: `Bearer ${token('cliente')}` };

const enDias = (d) => new Date(Date.now() + d * 86400000).toISOString().slice(0, 10);
const valido = () => ({ titulo: 'Feria', descripcion: 'Demo', fecha: enDias(10), capacidad: 5 });

beforeAll(startDB);
afterAll(stopDB);
beforeEach(() => Event.deleteMany({}));

describe('EP-02: eventos', () => {
  it('CP-05: un cliente no puede crear (403)', async () => {
    const res = await request(app).post('/api/events').set(cliente).send(valido());
    expect(res.status).toBe(403);
  });

  it('CP-06: el admin crea un evento (201) con 0 reservas', async () => {
    const res = await request(app).post('/api/events').set(admin).send(valido());
    expect(res.status).toBe(201);
    expect(res.body.reservas).toBe(0);
    expect(await Event.countDocuments()).toBe(1);
  });

  it.each([
    { titulo: '' },
    { descripcion: '' },
    { capacidad: 0 },
    { capacidad: 2.5 },
    { fecha: '2000-01-01' },
  ])('CP-07: datos inválidos %o responden 400', async (cambio) => {
    const res = await request(app).post('/api/events').set(admin).send({ ...valido(), ...cambio });
    expect(res.status).toBe(400);
  });

  it('CP-08: el admin modifica un evento (200)', async () => {
    const evento = await Event.create(valido());
    const res = await request(app).put(`/api/events/${evento.id}`).set(admin).send({ ...valido(), titulo: 'Nuevo' });
    expect(res.status).toBe(200);
    expect(res.body.titulo).toBe('Nuevo');
  });

  it('CP-09: capacidad menor que las reservas responde 400', async () => {
    const evento = await Event.create({ ...valido(), reservas: 3 });
    const res = await request(app).put(`/api/events/${evento.id}`).set(admin).send({ ...valido(), capacidad: 2 });
    expect(res.status).toBe(400);
  });

  it('evento inexistente responde 404', async () => {
    const res = await request(app).put(`/api/events/${new mongoose.Types.ObjectId()}`).set(admin).send(valido());
    expect(res.status).toBe(404);
  });

  it('CP-10: el cliente ve solo eventos vigentes y sus cupos', async () => {
    await Event.create([{ ...valido(), reservas: 2 }, { ...valido(), titulo: 'Pasado', fecha: '2000-01-01' }]);
    const res = await request(app).get('/api/events').set(cliente);
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0].cuposRestantes).toBe(3);
  });
});
