const express = require('express');
const router = express.Router();
const { registerUser, loginUser, getMe } = require('../controllers/auth.controller');
const { protect } = require('../middleware/auth.middleware');
const { rateLimit } = require('../middleware/rateLimit.middleware');

router.post('/register', rateLimit({ windowMs: 60_000, max: 10 }), registerUser);
router.post('/login', rateLimit({ windowMs: 60_000, max: 20 }), loginUser);
router.get('/me', protect, getMe);

module.exports = router;