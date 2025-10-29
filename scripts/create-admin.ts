import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from '../src/models/User';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/moose-lodge';

async function createAdmin() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    // Delete existing admin user if exists
    await User.deleteOne({ username: 'admin' });
    console.log('Removed existing admin user (if any)');

    // Hash the password
    const password = '1234';
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create new admin user
    const admin = await User.create({
      username: 'admin',
      password: hashedPassword,
      email: 'admin@mooselodge620.org',
      role: 'admin',
    });

    console.log('\n✅ Admin user created successfully!');
    console.log('\nLogin credentials:');
    console.log('  Username: admin');
    console.log('  Password: 1234');
    console.log(`\n  User ID: ${admin._id}`);

  } catch (error) {
    console.error('Error creating admin user:', error);
  } finally {
    await mongoose.disconnect();
    console.log('\nDisconnected from MongoDB');
  }
}

createAdmin();
