require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const {Player} = require('../models/GBG'); // adjust path

async function createAdmin() {
  await mongoose.connect(process.env.MONGO_URI);

  const existingAdmin = await Player.findOne({ username: 'admin' });
  if (existingAdmin) {
    console.log('Admin user already exists.');
    return process.exit(0);
  }

  const hashedPassword = await bcrypt.hash('changeme123', 10); // 🔐 change this immediately

  const adminUser = new Player({
    username: 'admin',
    email: 'steve.gaines@yahoo.co.uk',
    password: hashedPassword,
    role: 'admin'
  });

  await adminUser.save();
  console.log('Admin user created.');
  process.exit(0);
}

createAdmin().catch(err => {
  console.error(err);
  process.exit(1);
});