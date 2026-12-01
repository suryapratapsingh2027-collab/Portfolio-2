import Admin from '../models/Admin.js';

/** Creates the admin from env vars if missing. With reset=true, also resets the password. */
export async function ensureAdmin({ reset = false } = {}) {
  const { ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NAME } = process.env;
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
    console.warn('ADMIN_EMAIL / ADMIN_PASSWORD not set: skipping admin creation.');
    return null;
  }
  if (ADMIN_PASSWORD.length < 10) throw new Error('ADMIN_PASSWORD must be at least 10 characters.');
  const email = ADMIN_EMAIL.toLowerCase().trim();
  let admin = await Admin.findOne({ email });
  if (!admin) {
    admin = await Admin.create({ email, password: ADMIN_PASSWORD, name: ADMIN_NAME || 'Admin' });
    console.log(`✔ Admin created: ${email}`);
  } else if (reset) {
    admin.password = ADMIN_PASSWORD;
    await admin.save();
    console.log(`✔ Admin password reset: ${email}`);
  } else {
    console.log(`• Admin already exists: ${email}`);
  }
  return admin;
}
