const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { sendEmail } = require('../services/emailService');
const db = require('../services/db');

exports.renderRegister = (req, res) => res.render('auth/register', { error: '' });

exports.register = async (req, res) => 
{
    console.log("authController: Register: "+req.body.username);
    const { username, email, password } = req.body;
    try 
    {
      var result=db.createPlayer(username, email, password );       
      console.log("authController: Player created: "+req.body.username);
      res.render('auth/login', { redirect: '/', error: '' });
    } 
    catch (err) 
    {
      console.error("authController: Error creating player:", err);
      res.render('auth/register', { error: 'Username or email already in use' });
  }
};
// ********* WAZNY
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
// ********* WAZNY
exports.login = async (req, res) => 
{
  const { email, password } = req.body;
  const player = await db.loginPlayer(email,password);
  if (!player)
    return res.render('auth/login', { redirect: '/', error: 'Invalid credentials' });

  const token = jwt.sign(
  { id: player._id, username: player.username, role: player.role },process.env.JWT_SECRET, { expiresIn: '7d' });

  res.cookie('token', token, 
  {
    httpOnly: true,
    secure:false,
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
  const redirectTo = req.body.redirect || '/';
  res.redirect(redirectTo);
};

exports.renderForgotPassword = (req, res) => res.render('auth/forgot-password', { error: '', message: '' });

exports.forgotPassword = async (req, res) => 
{
  try
  {
    const { email } = req.body;
    console.log("forgotPassword: ["+email+"]");
    const token = crypto.randomBytes(32).toString('hex');
    const hash = crypto.createHash('sha256').update(token).digest('hex');

    const result=await db.setResetPasswordToken(email,hash);
    if (result!=0)
    {
      console.log("authController: forgotPassword: Could not reset password token");
      res.redirect('/'); 
      return;
    }
 
    const resetLink = getMyURL(req)+"/reset-password/"+token;

    await sendEmail(email, 'Reset your password', `Click to reset: ${resetLink}`);

    res.render('auth/forgot-password', { error: '', message: 'If that email exists, we sent a reset link.' });
  }
  catch(err)
  {
    console.log("authController: forgotPassword: Error: ["+err+"]");
    res.redirect('/'); 
  }
}

getMyURL=function(req)
{
  const protocol = req.protocol;
  const host = req.get('host'); 
  console.log("authController: getMyURL: ["+host+"]");
  return protocol+"://"+host;
}

exports.renderResetPassword = (req, res) => res.render('auth/reset-password', { error:'', token: req.params.token });

exports.resetPassword = async (req, res) => 
{
  const hash = crypto.createHash('sha256').update(req.params.token).digest('hex');
  const result = await db.resetPassword(hash,req.body.password);
  res.redirect('/login');
};