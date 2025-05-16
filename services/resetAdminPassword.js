const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const {Player} = require('../models/GBG');
const dotenv = require('dotenv');

dotenv.config();

mongoose.connect(process.env.MONGO_URI).then(async () => {
  const hash = await bcrypt.hash('changeme123', 10);
  await Player.updateOne({ username: 'admin' }, { password: hash });
  console.log('Password updated');
  process.exit(0);
});