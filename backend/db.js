const mongoose = require("mongoose");

function getMongoUri() {
  if (process.env.MONGO_URI) return process.env.MONGO_URI;
  const baseUri = process.env.MONGO_URL || "mongodb://localhost:27017";
  const databaseName = process.env.DB_NAME || "app";
  return `${baseUri.replace(/\/$/, "")}/${databaseName}`;
}

async function connectDatabase() {
  const mongoUri = getMongoUri();
  await mongoose.connect(mongoUri);
  console.log(`MongoDB connected: ${mongoUri.replace(/:\/\/.*@/, "://***@")}`);
}

module.exports = { connectDatabase, getMongoUri };