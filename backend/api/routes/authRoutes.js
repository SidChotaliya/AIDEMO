const express = require('express');
const authController = require('../controller/authController');
const authMiddleware = require('../middleware/authMiddleware');
const { signupRules, loginRules, handleValidation } = require('../validation/authValidation');

const router = express.Router();

router.post('/signup', signupRules, handleValidation, authController.signup);
router.post('/login', loginRules, handleValidation, authController.login);
router.post('/logout', authController.logout);
router.get('/me', authMiddleware.authenticate, authController.me);

module.exports = router;
