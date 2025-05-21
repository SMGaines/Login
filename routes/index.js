const express = require('express');
const router = express.Router();
const gbgController = require('../controllers/gbgController');
const authController = require('../controllers/authController');
const adminController = require('../controllers/adminController');
const utils = require('../services/utils');

router.get('/register', authController.renderRegister);
router.post('/register', authController.register);

router.get('/login', authController.renderLogin);
router.post('/login', authController.login);

router.get('/', gbgController.dashboard);
router.get('/guide', gbgController.guide);

router.get('/viewGBG', utils.isAuthenticated,gbgController.viewGBG);

router.get('/newGBG', utils.isAuthenticated,gbgController.renderNewGBGForm);
router.post('/newGBG', utils.isAuthenticated, gbgController.createNewGBG);

router.get('/scoreGBGSolution', utils.isAuthenticated,gbgController.renderScoreGBGSolutionForm);
router.post('/scoreGBGSolution', utils.isAuthenticated, gbgController.scoreGBGSolution);

router.get('/newGBGSolution', utils.isAuthenticated,gbgController.renderNewGBGSolutionForm);
router.post('/newGBGSolution', utils.isAuthenticated, gbgController.newGBGSolution);

router.get('/viewSolutionScores', utils.isAuthenticated,gbgController.viewSolutionScores);

router.get('/forgot-password', authController.renderForgotPassword);
router.post('/forgot-password', authController.forgotPassword);

router.get('/reset-password/:token',  authController.renderResetPassword);
router.post('/reset-password/:token', authController.resetPassword);

// Admin only functions
router.get('/clearPlayers', utils.isAdminAuthenticated, adminController.removeAllPlayers);
router.get('/clearGBGs',utils.isAdminAuthenticated,adminController.removeAllGBGs);
router.get('/clearSolutions',utils.isAdminAuthenticated,adminController.removeAllSolutions);
router.get('/clearVotes',utils.isAdminAuthenticated,adminController.removeAllVotes);
router.get('/cache',utils.isAdminAuthenticated,adminController.getCacheHitPercentage);
module.exports = router;