// Run once to create the admin account:
//   node src/seed-admin.js
import 'dotenv/config';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { Admin } from './models/Admin.js';

const USERNAME = process.env.ADMIN_USERNAME || 'raven';
const PASSWORD = process.env.ADMIN_PASSWORD || 'changeme123';

await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/prototype_ii');

const existing = await Admin.findOne({ username: USERNAME });
if (existing) {
  console.log(`Admin "${USERNAME}" already exists.`);
} else {
  const passwordHash = await bcrypt.hash(PASSWORD, 12);
  await Admin.create({ username: USERNAME, passwordHash });
  console.log(`Admin "${USERNAME}" created.`);
}

await mongoose.disconnect();
