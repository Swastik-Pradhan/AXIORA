const router = require('express').Router();
const { register, login, googleAuth, getAccounts, getMe, registerValidation, loginValidation } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

router.post('/register', registerValidation, register);
router.post('/login', loginValidation, login);
router.post('/google', googleAuth);
router.get('/accounts', getAccounts);
router.get('/me', protect, getMe);

module.exports = router;
