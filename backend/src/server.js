require('dotenv').config({ quiet: true });
const app = require('./app');
const { connectDB } = require('./config/db');

const PORT = process.env.PORT || 4000;

connectDB()
  .then(() => {
    console.log('MongoDB conectado');
    app.listen(PORT, () => console.log(`API en http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error('No se pudo iniciar:', err.message);
    process.exit(1);
  });