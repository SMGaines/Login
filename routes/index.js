const express = require('express');
const router = express.Router();
const mainController = require('../controllers/mainController');
const authController = require('../controllers/authController');
const adminController = require('../controllers/adminController');
const utils = require('../services/utils');

router.get('/register', authController.renderRegister);
router.post('/register', authController.register);

// ********* WAZNY
router.get('/login', authController.renderLogin);
router.post('/login', authController.login);

router.get('/', mainController.dashboard);

router.get('/forgot-password', authController.renderForgotPassword);
router.post('/forgot-password', authController.forgotPassword);

router.get('/reset-password/:token',  authController.renderResetPassword);
router.post('/reset-password/:token', authController.resetPassword);

// Admin only functions
router.get('/clearPlayers', utils.isAdminAuthenticated, adminController.removeAllPlayers);
module.exports = router;