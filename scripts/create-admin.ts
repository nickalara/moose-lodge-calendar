/**
 * Script to create an admin user in the database
 *
 * Usage: npx tsx scripts/create-admin.ts
 *
 * Make sure to set MONGODB_URI in your .env.local file before running
 */

import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import * as readline from 'readline';

// Load environment variables
require('dotenv').config({ path: '.env.local' });

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error('Error: MONGODB_URI environment variable is not set');
  console.error('Please create a .env.local file with your MongoDB connection string');
  process.exit(1);
}

// User Schema (duplicated here to avoid import issues)
const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    role: {
      type: String,
      enum: ['admin', 'member'],
      default: 'member',
    },
  },
  { timestamps: true }
);

const User = mongoose.models.User || mongoose.model('User', userSchema);

async function promptInput(question: string): Promise<string> {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      rl.close();
      resolve(answer);
    });
  });
}

async function createAdmin() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI!);
    console.log('Connected successfully\n');

    const username = await promptInput('Enter admin username: ');
    const email = await promptInput('Enter admin email: ');
    const password = await promptInput('Enter admin password: ');

    if (!username || !email || !password) {
      console.error('Error: All fields are required');
      process.exit(1);
    }

    if (password.length < 6) {
      console.error('Error: Password must be at least 6 characters long');
      process.exit(1);
    }

    console.log('\nHashing password...');
    const hashedPassword = await bcrypt.hash(password, 10);

    console.log('Creating admin user...');
    const admin = await User.create({
      username,
      email,
      password: hashedPassword,
      role: 'admin',
    });

    console.log('\nAdmin user created successfully!');
    console.log('Username:', admin.username);
    console.log('Email:', admin.email);
    console.log('Role:', admin.role);
    console.log('\nYou can now login at /admin/login');

    await mongoose.connection.close();
    process.exit(0);
  } catch (error: any) {
    console.error('\nError creating admin user:', error.message);
    if (error.code === 11000) {
      console.error('A user with this username or email already exists');
    }
    await mongoose.connection.close();
    process.exit(1);
  }
}

createAdmin();
