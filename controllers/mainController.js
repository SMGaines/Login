const db = require('../services/db');

exports.dashboard = async (req, res) => 
{
  try
  {
      res.render('dashboard', { error: ""}); 
  }
  catch(err)
  {
    console.error('gbgController: Dashboard access error:', err.message);
    res.render('auth/login', { redirect: (req.query.redirect || '/'), error: '' });
  }
};
