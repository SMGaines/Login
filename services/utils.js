const jwt = require('jsonwebtoken');

exports.isAuthenticated=function(req, res, next) 
{
    const token = req.cookies.token;
    if (!token) 
    {
      console.error("isAuthenticated: No token");
      return res.redirect(`/login?redirect=${encodeURIComponent(req.originalUrl)}`);
    }
  
    try 
    {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = decoded; // store decoded user info
      return next();
    } 
    catch (err) 
    {
      console.error("isAuthenticated: JWT verify failed:", err.message);
      return res.redirect(`/login?redirect=${encodeURIComponent(req.originalUrl)}`);
    }
}

exports.isAdminAuthenticated=function(req, res, next) 
{
  const token = req.cookies.token;
  if (!token) {
    console.error("isAdminAuthenticated: No token");
    return res.redirect(`/login?redirect=${encodeURIComponent(req.originalUrl)}`);
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (decoded.role !== 'admin') {
      console.warn(`Access denied: user ${decoded.username} is not an admin`);
      return res.status(403).send('Access denied: Admins only');
    }
    req.user = decoded; // store decoded user info
    return next();
  } catch (err) {
    console.error("isAdminAuthenticated: JWT verify failed:", err.message);
    return res.redirect(`/login?redirect=${encodeURIComponent(req.originalUrl)}`);
  }
}