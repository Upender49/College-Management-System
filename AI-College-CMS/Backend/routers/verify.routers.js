const express = require('express');
const router = express.Router({mergeParams : true});
const verification = require('../controllers/verify.controllers');


router.get('/:token' , verification.verify);

module.exports = router