const express = require('express');
const router = express.Router({ mergeParams: true });
const uploadsControllers = require('../controllers/uploadTimeRegister.controllers');
// const uploadsFileControllers = require('../middlewares/uploads.middlewares');
const multerUpload = require('../middlewares/uploads.middlewares');

router.post('/', multerUpload.single('file'), uploadsControllers.createUpload);
router.get('/:id', uploadsControllers.getUploadById);
router.put('/:id', uploadsControllers.updateUploadDetails);
router.delete('/:id', uploadsControllers.deleteUpload);

module.exports = router;