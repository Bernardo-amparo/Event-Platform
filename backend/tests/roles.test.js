process.env.JWT_SECRET = 'secreto-de-pruebas';
const express = require('express');
const jwt = require('jsonwebtoken');
const request = require('supertest');
const { verificarToken, permitirRol } = require('../src/middlewares/auth');

const app = express();
app.get('/solo-admin', verificarToken, permitirRol('admin'), (req, res) => res.json({ ok: true }));

const token = (rol) => jwt.sign({ id: '1', rol }, process.env.JWT_SECRET);
const pedir = (t) => {
  const req = request(app).get('/solo-admin');
  return t ? req.set('Authorization', `Bearer ${t}`) : req;
};

describe('HU-03: acceso por rol', () => {
  it('CP-04: sin token responde 401', async () => {
    expect((await pedir()).status).toBe(401);
  });

  it('token falso responde 401', async () => {
    expect((await pedir('abc')).status).toBe(401);
  });

  it('cliente en ruta de admin responde 403', async () => {
    expect((await pedir(token('cliente'))).status).toBe(403);
  });

  it('admin entra', async () => {
    expect((await pedir(token('admin'))).status).toBe(200);
  });
});
