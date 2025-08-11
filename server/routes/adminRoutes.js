const express = require('express');
const router = express.Router();
const { adminregister, adminlogin, adminforgotPassword, adminresetPassword, adminchangePassword, adminlogout } = require('../controllers/AdminAuthController');
const adminauthMiddleware = require('../middleware/adminAuthMiddleware');

router.post('/adminregister', adminregister);
router.post('/adminlogin', adminlogin);
router.post('/adminforgot-password', adminforgotPassword);
router.post('/adminreset-password/:token', adminresetPassword);
router.post('/adminchange-password', adminauthMiddleware, adminchangePassword);
// router.put('/update-profile', authMiddleware, updateProfile);
router.post('/adminlogout', adminlogout);
// console.log({ register, login, forgotPassword, resetPassword, changePassword, logout, updateProfile });

module.exports = router;