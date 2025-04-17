function isAdminAuthenticated(req, res, next) 
{
    if (req.session && req.session.isAdmin) {
      next(); // User is authenticated
    } else {
      res.redirect('/login'); // Or send 403 / custom page
    }
  }

  module.exports = { isAdminAuthenticated };