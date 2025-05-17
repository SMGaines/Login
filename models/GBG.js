const mongoose = require('mongoose');
const { Schema } = mongoose;
const bcrypt = require('bcrypt');

const playerSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  email:    { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role:     { type: String, enum: ['user', 'admin'], default: 'user' }, // 👈 added this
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

const gbgSchema = new Schema({
  creator: { type: Schema.Types.ObjectId, ref: 'Player', required: true },
  creator_name: { type: String, required: true },
  phrases: [{ type: String, required: true }], // Should be 3 words/phrases
  createdAt: { type: Date, default: Date.now },
  isActive: { type: Boolean, default: true }, // If the round is active
  numSolutions: { type: Number, default: 0 },
  comment: { type: String, required: true }
});

// Solution Schema
const solutionSchema = new Schema({
  gbg: { type: Schema.Types.ObjectId, ref: 'GBG', required: true },
  author: { type: Schema.Types.ObjectId, ref: 'Player', required: true },
  phrasesFrom2Via: [{ type: String, required: true }], // Between From and Via
  phrasesVia2To: [{ type: String, required: true }], // Between Via and To
  createdAt: { type: Date, default: Date.now },
  comment: { type: String, required: true },

  // Denormalized for performance reasons
  avgIntelligence: { type: Number, default: 0 },
  avgOriginality: { type: Number, default: 0 },
  avgElegance: { type: Number, default: 0 },
  voteCount: { type: Number, default: 0 }
});

solutionSchema.post('save', async function(doc, next) 
{
  try 
  {
    const {GBG}= require('../models/GBG');
    await GBG.findByIdAndUpdate(doc.gbg, { $inc: { numSolutions: 1 } });
    next();
  } catch (err) {
    next(err);
  }
});

// Vote Schema
const voteSchema = new Schema({
  solution: { type: Schema.Types.ObjectId, ref: 'Solution', required: true },
  voter: { type: Schema.Types.ObjectId, ref: 'Player', required: true },
  voterName: { type: String, required: true },
  scoreIntelligence: { type: Number, min: 1, max: 10, required: true },
  scoreOriginality: { type: Number, min: 1, max: 10, required: true },
  scoreElegance: { type: Number, min: 1, max: 10, required: true },
  comment: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

// Models
const Player = mongoose.model('Player', playerSchema);
const GBG = mongoose.model('GBG', gbgSchema);
const Solution = mongoose.model('Solution', solutionSchema);
const Vote = mongoose.model('Vote', voteSchema);

module.exports = {
  Player: mongoose.model('Player', playerSchema),
  GBG: mongoose.model('GBG', gbgSchema),
  Solution: mongoose.model('Solution', solutionSchema),
  Vote: mongoose.model('Vote', voteSchema)
};