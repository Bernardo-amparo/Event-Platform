const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const { connectDB } = require('../../src/config/db');

let server;

// Base de datos temporal en memoria: las pruebas nunca tocan tus datos reales.
async function startDB() {
  server = await MongoMemoryServer.create();
  await connectDB(server.getUri());
}

async function stopDB() {
  await mongoose.disconnect();
  if (server) await server.stop();
}

module.exports = { startDB, stopDB };