import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '../.env') });

import User from '../src/models/User.js';

const seedAdmin = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/shilpsetu';
    await mongoose.connect(mongoUri);
    console.log('[Seed] Connected to MongoDB.');

    const adminEmail = (process.env.ADMIN_EMAIL || 'admin@shilpsetu.in').toLowerCase().trim();
    const adminPassword = process.env.ADMIN_PASSWORD || 'AdminSecure@ShilpSetu2026';
    const adminName = process.env.ADMIN_NAME || 'Platform Administrator';

    let admin = await User.findOne({ email: adminEmail });

    if (admin) {
      console.log(`[Seed] Admin already exists with email: ${adminEmail}`);
      admin.role = 'admin';
      admin.accountStatus = 'active';
      await admin.save();
      console.log('[Seed] Admin account status verified.');
    } else {
      const passwordHash = await User.hashPassword(adminPassword);
      admin = await User.create({
        name: adminName,
        email: adminEmail,
        passwordHash,
        role: 'admin',
        accountStatus: 'active',
        phone: '+91 9876543210',
      });
      console.log(`[Seed] Successfully created primary Administrator account!`);
      console.log(`Email:    ${adminEmail}`);
      console.log(`Password: ${adminPassword}`);
    }

    await mongoose.disconnect();
    console.log('[Seed] Disconnected from MongoDB. Admin seed complete.');
    process.exit(0);
  } catch (error) {
    console.error(`[Seed Error] Failed to seed admin: ${error.message}`);
    process.exit(1);
  }
};

seedAdmin();
