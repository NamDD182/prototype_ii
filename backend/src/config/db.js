// MongoDB connection helper (Mongoose).
import mongoose from 'mongoose';

const MONGODB_URI =
  process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/prototype_ii';

export async function connectDB() {
  await mongoose.connect(MONGODB_URI);
  console.log('Connected to MongoDB:', MONGODB_URI);
  return mongoose.connection;
}
