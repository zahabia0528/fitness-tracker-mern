const path = require('path');
const fs = require('fs');
const mongoose = require('mongoose');

let memoryServer = null;

async function connectDB() {
  const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/fitness_tracker';

  // Try connecting to configured MongoDB first (local mongod or MongoDB Atlas)
  if (process.env.USE_EMBEDDED_MONGO !== 'true') {
    try {
      await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 2500 });
      console.log(`MongoDB connected: ${mongoose.connection.host}`);
      return;
    } catch (err) {
      console.log('External MongoDB not reachable, starting embedded local MongoDB...');
    }
  }

  // Seamless fallback: run a real local MongoDB instance with persistent local storage
  const { MongoMemoryServer } = require('mongodb-memory-server');
  const dbPath = path.join(__dirname, '..', 'data', 'mongo');
  fs.mkdirSync(dbPath, { recursive: true });

  const options =
    process.env.NODE_ENV === 'test'
      ? { instance: { launchTimeout: 30000 } }
      : { instance: { dbPath, storageEngine: 'wiredTiger', launchTimeout: 30000 } };

  memoryServer = await MongoMemoryServer.create(options);
  const embeddedUri = memoryServer.getUri('fitness_tracker');
  await mongoose.connect(embeddedUri);
  console.log(`Embedded MongoDB connected (${process.env.NODE_ENV === 'test' ? 'in-memory' : dbPath})`);
}

async function closeDB() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}

module.exports = { connectDB, closeDB };
