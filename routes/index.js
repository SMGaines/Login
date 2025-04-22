const express = require('express');
const router = express.Router();
const artWorkController = require('../controllers/artWorkController');
const authController = require('../controllers/authController');

const multer = require('multer');
const path = require('path');

// Multer setup
const storage = multer.diskStorage(
{
    destination: (req, file, cb) => cb(null, 'images'),
    filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname))
});
const upload = multer({ storage: storage });
const { isAdminAuthenticated } = require('../middleware/auth');

// Admin routes
router.get('/login',authController.getLoginPage);
router.post('/login', authController.login);
router.get('/logout', authController.logout);

router.get('/admin', isAdminAuthenticated, artWorkController.adminMainPage);
router.get('/adminGetAllArtworks', isAdminAuthenticated, artWorkController.adminGetAllArtworks);
router.get('/adminViewArtwork', isAdminAuthenticated, artWorkController.adminGetArtWorkById);
router.get('/adminDeleteArtwork', isAdminAuthenticated, artWorkController.adminDeleteArtwork);
router.get('/adminDeleteArtworkConfirm', isAdminAuthenticated, artWorkController.adminDeleteArtworkConfirm);
router.get('/adminAddArtwork', isAdminAuthenticated, artWorkController.adminGetAddArtworkForm);
router.post('/adminAddArtwork', isAdminAuthenticated, upload.fields([{ name: 'image', maxCount: 1 },{ name: 'qrCode', maxCount: 1 }]), artWorkController.adminPostNewArtwork);
router.post('/adminEditArtwork', isAdminAuthenticated, upload.fields([{ name: 'image', maxCount: 1 },{ name: 'qrCode', maxCount: 1 }]), artWorkController.adminEditArtwork);
router.get('/adminEditArtwork', isAdminAuthenticated, upload.fields([{ name: 'image', maxCount: 1 },{ name: 'qrCode', maxCount: 1 }]), artWorkController.adminEditArtworkForm);

// User routes
router.get('/viewArtwork', artWorkController.getArtWorkById);
router.get('/makeOffer', artWorkController.getMakeOfferForm);
router.post('/makeOffer', artWorkController.postNewOffer);
router.get('/getAllArtworks', artWorkController.getAllArtworks);

router.get('/emptyDB',artWorkController.emptyDB);

module.exports = router;