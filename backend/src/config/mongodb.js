'use strict';

const mongoose = require('mongoose');
const env = require('./env');

let isConnected = false;

async function connectMongoDB() {
  if (isConnected) return mongoose.connection;
  try {
    await mongoose.connect(env.mongodbUri, {
      serverSelectionTimeoutMS: 5000,
    });
    isConnected = true;
    console.log(`[YatraSetu] Connected to MongoDB: ${mongoose.connection.name}`);
    return mongoose.connection;
  } catch (err) {
    console.error('[YatraSetu] MongoDB connection error:', err.message);
    throw err;
  }
}

module.exports = { connectMongoDB, mongoose };
