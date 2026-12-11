process.env.JWT_SECRET = 'secreto-de-pruebas';
const request = require('supertest');
const app = require('../src/app');
const seed = require('../src/seed/seed');
const { startDB, stopDB } = require('./helpers/db');

beforeAll(async () => {
  await startDB();
  await seed();
});
afterAll(stopDB);

const login = (email, password) => request(app).post('/api/auth/login').send({ email, password });

describe('HU-01: login', () => {
  it('CP-01: credenciales válidas devuelven token y rol, sin contraseña', async () => {
    const res = await login('admin@event.com', 'Admin123!');

    expect(res.status).toBe(200);
    expect(res.body.token).toBeDefined();
    expect(res.body.usuario.rol).toBe('admin');
    expect(res.body.usuario.password).toBeUndefined();
  });

  it('CP-02: contraseña incorrecta responde 401', async () => {
    const res = await login('admin@event.com', 'mala');

    expect(res.status).toBe(401);
    expect(res.body.message).toBe('Credenciales inválidas');
  });

  it('correo inexistente responde igual', async () => {
    const res = await login('nadie@event.com', 'Admin123!');

    expect(res.status).toBe(401);
    expect(res.body.message).toBe('Credenciales inválidas');
  });

  it('datos vacíos responden 400', async () => {
    const res = await login('', '');

    expect(res.status).toBe(400);
  });
});
