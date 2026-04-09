const express = require('express');
const router = express.Router();
const cmsAdminAuth = require('../middlewares/cms-admin.auth.middleware');
const {
  getColleges,
  getCollegeById,
  updateStatus,
  createCollegeAdmin,
} = require('../controllers/cms-admin.college.controllers');

// All college dashboard routes require CMS-Admin portal auth
router.use(cmsAdminAuth);

router.get('/', getColleges);
router.get('/:id', getCollegeById);
router.patch('/:id/status', updateStatus);
router.post('/:id/create-admin', createCollegeAdmin);

module.exports = router;
