const mongoose = require('mongoose');

// Vercel serverless functions can be invoked many times per minute, each in
// its own execution context, so we cache the connection on the global scope
// to avoid exhausting MongoDB's connection limit.
let cached = global._aaremMongoose;
if (!cached) {
  cached = global._aaremMongoose = { conn: null, promise: null };
}

async function connectDB() {
  if (cached.conn) return cached.conn;

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI is not set. Add it to your .env file (see .env.example).');
  }

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(uri, { serverSelectionTimeoutMS: 8000 })
      .then((m) => m);
  }
  cached.conn = await cached.promise;
  return cached.conn;
}

module.exports = connectDB;
