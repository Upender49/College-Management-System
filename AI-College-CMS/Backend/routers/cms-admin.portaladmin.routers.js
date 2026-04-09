const express = require('express');
const router = express.Router();
const cmsAdminAuth = require('../middlewares/cms-admin.auth.middleware');
const { getProfile, getActivityLogs } = require('../controllers/cms-admin.portaladmin.controllers');

router.use(cmsAdminAuth);

router.get('/profile', getProfile);
router.get('/logs', getActivityLogs);

module.exports = router;
