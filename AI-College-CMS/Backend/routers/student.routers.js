const express = require('express');
const router = express.Router({mergeParams: true});
const studentsControllers = require('../controllers/student.controllers');
const { protectStudent } = require('../middlewares/student.auth.middlewares');
const { protectAny } = require('../middlewares/central.auth.middlewares');
const { protectAdmin } = require('../middlewares/admin.auth.middlewares');

router.post('/' , studentsControllers.createStudent);
router.post('/:type/get/filters' , protectAny, studentsControllers.getAssignStudentsWithFilters);
router.get('/', protectAny, studentsControllers.getAllStudents);
router.get('/:id', protectAny , studentsControllers.getStudentById);

router.post("/login" , studentsControllers.login);
router.post('/loginOtp' , studentsControllers.loginotp);
router.post('/resendOtp' , studentsControllers.resendOpt);
router.post('/removeOtp' , studentsControllers.removeOpt);

router.put('/:id', protectStudent, studentsControllers.updateStudentProfile);
router.delete('/:id', protectStudent, studentsControllers.deleteStudent);

router.post('/:id/events', protectStudent, studentsControllers.registerForEvent);
router.delete('/:id/events/:eventId', protectStudent, studentsControllers.unregisterFromEvent);

router.post('/:id/ai-chat', protectStudent, studentsControllers.addAiChatSession);
router.patch('/:id/academic', protectStudent, studentsControllers.updateAcademicReference);

module.exports = router;