// Usage: npm run create-admin            -> creates admin from ADMIN_EMAIL/ADMIN_PASSWORD if missing
//        npm run create-admin -- --reset -> also resets that admin's password
import '../config/env.js';
import { connectDB, disconnectDB } from '../config/db.js';
import { ensureAdmin } from './adminAccount.js';

try {
  await connectDB();
  await ensureAdmin({ reset: process.argv.includes('--reset') });
} catch (e) {
  console.error(e.message);
  process.exitCode = 1;
} finally {
  await disconnectDB();
}
