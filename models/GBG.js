const mongoose = require('mongoose');
const { Schema } = mongoose;
const bcrypt = require('bcrypt');

// ********* WAZNY
const playerSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  email:    { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role:     { type: String, enum: ['user', 'superuser', 'admin'], default: 'user' }, // 👈 added this
  resetPasswordToken: String,
  resetPasswordExpires: Date,
}, { timestamps: true });

playerSchema.pre('save', async function (next) 
{
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

playerSchema.methods.comparePassword = function (candidatePassword) 
{
  console.log("comparePassword: ["+candidatePassword+"] ["+this.password+"]");
  return bcrypt.compare(candidatePassword, this.password);
};


// Models
const Player = mongoose.model('Player', playerSchema);

module.exports = {
  Player: mongoose.model('Player', playerSchema)
};