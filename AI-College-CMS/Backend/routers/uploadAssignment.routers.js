const express = require('express');
const router = express.Router({ mergeParams: true });
const uploadAssignmentControllers = require('../controllers/uploadAssignment.controllers');

router.post('/', uploadAssignmentControllers.createUploadAssignment);
router.get('/student/:type/:id', uploadAssignmentControllers.getUploadsByStudent);
router.get('/student/assignment/:type/:studentId/:assignmentId', uploadAssignmentControllers.getUploadByStudentAndAssignment);
router.delete('/student/:type/:studentId/:assignmentId', uploadAssignmentControllers.deleteUploadAssignment);
router.get('/assignment/:id', uploadAssignmentControllers.getUploadsByAssignment);

module.exports = router;
