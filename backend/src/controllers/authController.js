const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

async function login(req, res) {
  const { email, password } = req.body || {};
  if (typeof email !== 'string' || typeof password !== 'string' || !email || !password) {
    return res.status(400).json({ message: 'Correo y contraseña son obligatorios' });
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+password');
  const valido = user && (await bcrypt.compare(password, user.password));
  if (!valido) return res.status(401).json({ message: 'Credenciales inválidas' });

  const token = jwt.sign({ id: user.id, rol: user.rol }, process.env.JWT_SECRET, { expiresIn: '2h' });
  res.json({ token, usuario: { nombre: user.nombre, email: user.email, rol: user.rol } });
}

module.exports = { login };
