const express = require('express');
const router = express.Router();
const cmsAdminAuth = require('../middlewares/cms-admin.auth.middleware');
const { getQueries, createQuery } = require('../controllers/cms-admin.help.controllers');

router.use(cmsAdminAuth);

router.get('/', getQueries);
router.post('/', createQuery);

module.exports = router;
