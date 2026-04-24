const express = require('express');
const router = express.Router();
const { register, login } = require('../controllers/auth.controller');

router.post('/register', register);
router.post('/login', login);

// Google OAuth routes — placeholder for Day 3
// router.get('/google', ...)
// router.get('/google/callback', ...)

module.exports = router;