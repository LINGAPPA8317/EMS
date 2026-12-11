import mongoose from 'mongoose';
import { connectDB } from '../src/config/db.js';
import { ROLES } from '../src/config/roles.js';
import User from '../src/models/User.js';

/**
 * Updates the Admin user's password in MongoDB using SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD
 * from server/.env (or an optional password argument).
 * Uses user.save() so the Mongoose pre-save bcrypt hook hashes the password automatically.
 */
const updateAdminPassword = async () => {
  const adminEmail = (process.env.SEED_ADMIN_EMAIL || '').trim().toLowerCase();
  const newPassword = process.argv[2] || process.env.SEED_ADMIN_PASSWORD || '';

  if (!adminEmail || !newPassword) {
    console.error('SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD must be set in server/.env.');
    process.exit(1);
  }

  if (newPassword.length < 8) {
    console.error('Admin password must be at least 8 characters long.');
    process.exit(1);
  }

  try {
    await connectDB();

    const adminUser = await User.findOne({ email: adminEmail }).select('+password');

    if (!adminUser) {
      console.error(`No user found with email "${adminEmail}". Run "npm run seed:admin" first.`);
      process.exitCode = 1;
      return;
    }

    if (adminUser.role !== ROLES.ADMIN) {
      console.error(`User "${adminEmail}" does not have the admin role (role: ${adminUser.role}).`);
      process.exitCode = 1;
      return;
    }

    adminUser.password = newPassword;
    adminUser.tokenVersion += 1;
    adminUser.isActive = true;
    await adminUser.save();

    console.log(`Admin password updated successfully for "${adminUser.email}".`);
  } catch (error) {
    console.error('Failed to update Admin password:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};

updateAdminPassword();
