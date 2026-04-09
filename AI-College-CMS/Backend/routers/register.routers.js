const express = require('express');
const router = express.Router();
const { registerCollege } = require('../controllers/register.controllers');

// POST /register — Public route for college self-registration
router.post('/', registerCollege);

module.exports = router;
