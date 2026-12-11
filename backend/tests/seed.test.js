const bcrypt = require('bcrypt');
const seed = require('../src/seed/seed');
const User = require('../src/models/User');
const Event = require('../src/models/Event');
const { startDB, stopDB } = require('./helpers/db');

beforeAll(startDB);
afterAll(stopDB);

describe('HU-13: seed', () => {
  it('CP-19: crea 1 admin, 3 clientes y 3 eventos', async () => {
    await seed();

    expect(await User.countDocuments({ rol: 'admin' })).toBe(1);
    expect(await User.countDocuments({ rol: 'cliente' })).toBe(3);
    expect(await Event.countDocuments()).toBe(3);
  });

  it('CP-20: ejecutarlo de nuevo no duplica', async () => {
    await seed();
    await seed();

    expect(await User.countDocuments()).toBe(4);
    expect(await Event.countDocuments()).toBe(3);
  });

  it('guarda las contraseñas con bcrypt', async () => {
    const admin = await User.findOne({ rol: 'admin' }).select('+password');

    expect(admin.password).not.toBe('Admin123!');
    expect(await bcrypt.compare('Admin123!', admin.password)).toBe(true);
  });
});
