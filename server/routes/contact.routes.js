const express = require('express');
const router = express.Router();
const { submitContact } = require('../controllers/contact.controller');
const { rateLimit } = require('../middleware/rateLimit.middleware');

router.post('/', rateLimit({ windowMs: 60_000, max: 8 }), submitContact);

module.exports = router;
