import mongoose from 'mongoose';
import env from './env.js';

mongoose.set('strictQuery', true);
// Never let user input build operators like $where / $gt from query strings.
mongoose.set('sanitizeFilter', true);

export async function connectDB(uri = env.mongoUri) {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
  console.log(`MongoDB connected: ${mongoose.connection.host}/${mongoose.connection.name}`);
  return mongoose.connection;
}

export async function disconnectDB() {
  await mongoose.disconnect();
}
