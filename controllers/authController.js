const { Player } = require('../models/GBG');
const { Solution } = require('../models/GBG');
const { GBG } = require('../models/GBG');

const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { sendEmail } = require('../services/emailService');

exports.renderRegister = (req, res) => res.render('auth/register', { error: '' });

exports.register = async (req, res) => 
{
    console.log("authController: Register: "+req.body.username);
    const { username, email, password } = req.body;
    try 
    {
        const player = new Player({ username, email, password });
        await player.save();         
        console.log("authController: Player created: "+req.body.username);
        res.render('auth/login', { redirect: '/', error: '' });
    } 
    catch (err) 
    {
      console.error("authController: Error creating player:", err);
      res.render('auth/register', { error: 'Username or email already in use' });
  }
};

exports.renderLogin = (req, res) => 
{
  console.log("renderLogin: ["+req.query.redirect+"]");
  if (req.query.redirect)
    res.render('auth/login', { redirect: req.query.redirect, error: '' });
  else
  {
    console.log("Default redirect");
    res.render('auth/login', { redirect: '/', error: '' });
  }
}

exports.login = async (req, res) => 
{
  const { email, password } = req.body;
  const player = await Player.findOne({ email });

  if (!player || !(await player.comparePassword(password)))
    return res.render('auth/login', { redirect: '/', error: 'Invalid credentials' });

  const token = jwt.sign({ id: player._id }, process.env.JWT_SECRET, { expiresIn: '7d' });

  res.cookie('token', token, {
    httpOnly: true,
    secure:false,
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
  console.log('Set cookie token:', token);
  // Redirect to originally intended URL or home
  console.log("login: ["+req.body.redirect+"]");
  const redirectTo = req.body.redirect || '/';
  res.redirect(redirectTo);
};

exports.removeAllPlayers = async (req, res) => 
{
    console.log("Emptying players");
    await Player.deleteMany();
}

exports.removeAllGBGs = async (req, res) => 
{
      console.log("Emptying GBGs");
      await GBG.deleteMany();
}

exports.removeAllSolutions = async (req, res) => 
{
      console.log("Emptying solutions");
      await Solution.deleteMany();
}

exports.renderForgotPassword = (req, res) => res.render('auth/forgot-password', { error: '', message: '' });

exports.forgotPassword = async (req, res) => {
  const { email } = req.body;
  const player = await Player.findOne({ email });
  if (!player) return res.render('auth/forgot-password', { error: 'Player not found', message: '' });

  const token = crypto.randomBytes(32).toString('hex');
  const hash = crypto.createHash('sha256').update(token).digest('hex');

  player.resetPasswordToken = hash;
  player.resetPasswordExpires = Date.now() + 3600000;
  await player.save();

  const resetLink = `http://yourdomain.com/reset-password/${token}`;
  await sendEmail(email, 'Reset your password', `Click to reset: ${resetLink}`);

  res.render('auth/forgot-password', { message: 'If that email exists, we sent a reset link.' });
};

exports.renderResetPassword = (req, res) => res.render('auth/reset-password', { token: req.params.token });

exports.resetPassword = async (req, res) => {
  const hash = crypto.createHash('sha256').update(req.params.token).digest('hex');
  const player = await Player.findOne({
    resetPasswordToken: hash,
    resetPasswordExpires: { $gt: Date.now() },
  });

  if (!player) return res.render('auth/reset-password', { error: 'Invalid or expired token' });

  player.password = req.body.password;
  player.resetPasswordToken = undefined;
  player.resetPasswordExpires = undefined;
  await player.save();

  res.redirect('/login');
};