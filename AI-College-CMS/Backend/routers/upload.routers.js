const express = require('express');
const router = express.Router({mergeParams: true});
const uploadsControllers = require('../controllers/upload.controllers');
// const uploadsFileControllers = require('../middlewares/uploads.middlewares');
const multerUpload = require('../middlewares/uploads.middlewares');

router.post('/', multerUpload.single('file'), uploadsControllers.createUpload);
router.get('/', uploadsControllers.getAllUploads);
router.get('/:id', uploadsControllers.getUploadById);
router.get('/user/:userType/:userId', uploadsControllers.getUploadsByUser);
router.get('/college/:collegeId', uploadsControllers.getUploadsByCollege);
router.put('/:id', uploadsControllers.updateUploadDetails);
router.delete('/:id', uploadsControllers.deleteUpload);

module.exports = router;