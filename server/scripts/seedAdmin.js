import mongoose from 'mongoose';
import { connectDB } from '../src/config/db.js';
import { ROLES } from '../src/config/roles.js';
import User from '../src/models/User.js';

/**
 * Seeds the initial Admin user safely from environment variables.
 * Idempotent: skips creation if an admin or matching email already exists.
 */
const seedAdmin = async () => {
  const adminName = (process.env.SEED_ADMIN_NAME || 'System Administrator').trim();
  const adminEmail = (process.env.SEED_ADMIN_EMAIL || '').trim().toLowerCase();
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || '';

  if (!adminEmail || !adminPassword) {
    console.error('SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD must be set in server/.env.');
    process.exit(1);
  }

  if (adminPassword.length < 8) {
    console.error('SEED_ADMIN_PASSWORD must be at least 8 characters long.');
    process.exit(1);
  }

  try {
    await connectDB();

    const existingUser = await User.findOne({ email: adminEmail });
    if (existingUser) {
      console.log(`Seed skipped: user with email "${adminEmail}" already exists (role: ${existingUser.role}).`);
      return;
    }

    const adminUser = await User.create({
      name: adminName,
      email: adminEmail,
      password: adminPassword,
      role: ROLES.ADMIN,
      isActive: true,
    });

    console.log(`Initial Admin account created successfully:`);
    console.log(`  Name : ${adminUser.name}`);
    console.log(`  Email: ${adminUser.email}`);
    console.log(`  Role : ${adminUser.role}`);
  } catch (error) {
    console.error('Failed to seed Admin account:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};

seedAdmin();
