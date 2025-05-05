// middleware/auth.js
const jwt = require('jsonwebtoken');
const {Player} = require('../models/GBG');

module.exports = async function attachPlayer(req, res, next) 
{
  const token = req.cookies.token;
  if (token) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      res.locals.player = await Player.findById(decoded.id);
      console.log('PLAYER:', res.locals.player?res.locals.player.username :'None');
    } catch (err) {
      console.error('JWT verification failed:', err.message);
      res.locals.player = null;
    }
  } else {
    res.locals.player = null;
  }
  next();
};