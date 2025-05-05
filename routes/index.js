const express = require('express');
const router = express.Router();
const gbgController = require('../controllers/gbgController');
const authController = require('../controllers/authController');
const jwt = require('jsonwebtoken');

function isAuthenticated(req, res, next) 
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
      console.log("isAuthenticated:"+req.user);
      return next();
    } 
    catch (err) 
    {
      console.error("isAuthenticated: JWT verify failed:", err.message);
      return res.redirect(`/login?redirect=${encodeURIComponent(req.originalUrl)}`);
    }
}

router.get('/register', authController.renderRegister);
router.post('/register', authController.register);

router.get('/login', authController.renderLogin);
router.post('/login', authController.login);

router.get('/', gbgController.dashboard);

router.get('/viewGBG', isAuthenticated,gbgController.viewGBG);

router.get('/newGBG', isAuthenticated,gbgController.renderNewGBGForm);
router.post('/newGBG', isAuthenticated, gbgController.createNewGBG);

router.get('/scoreGBGSolution', isAuthenticated,gbgController.renderScoreGBGSolutionForm);
router.post('/scoreGBGSolution', isAuthenticated, gbgController.scoreGBGSolution);

router.get('/newGBGSolution', isAuthenticated,gbgController.renderNewGBGSolutionForm);
router.post('/newGBGSolution', isAuthenticated, gbgController.newGBGSolution);

router.get('/forgot-password', authController.renderForgotPassword);
router.post('/forgot-password', authController.forgotPassword);

router.get('/reset-password/:token', authController.renderResetPassword);
router.post('/reset-password/:token', authController.resetPassword);

router.get('/clearPlayers',authController.removeAllPlayers);
router.get('/clearGBGs',authController.removeAllGBGs);
router.get('/clearSolutions',authController.removeAllSolutions);
module.exports = router;