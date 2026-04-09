const express = require('express');
// const app = express();
const router = express.Router({mergeParams: true});
const teachersControllers = require('../controllers/teacher.controllers');
const { protectTeacher } = require('../middlewares/teacher.auth.middlewares');
const {protectAny} = require('../middlewares/central.auth.middlewares'); 
const { protectAdmin } = require('../middlewares/admin.auth.middlewares');
const createAssignmentRouter = require('./createAssignment.routers');

router.use('/assignment' , createAssignmentRouter);
router.post('/', protectAdmin, teachersControllers.createTeacher);
router.get('/', protectAny, teachersControllers.getAllTeachers);
router.get('/:id', protectAny, teachersControllers.getTeacherById);

router.post("/login" , teachersControllers.login);
router.post('/loginOtp' , teachersControllers.loginotp);
router.post('/resendOtp' , teachersControllers.resendOpt);
router.post('/removeOtp' , teachersControllers.removeOpt);

router.put('/:id', protectTeacher, teachersControllers.updateTeacherProfile);
router.delete('/:id', protectTeacher, teachersControllers.deleteTeacher);

router.post('/:id/subjects', protectTeacher, teachersControllers.addSubjectHandle);
router.patch('/:id/subjects/:handleId/dates', protectTeacher, teachersControllers.updateSubjectDates);

router.post('/:id/attendance', protectTeacher, teachersControllers.addAttendanceRecord);

router.post('/:id/mentor', protectTeacher, teachersControllers.addMentorGroup);
router.post('/:id/mentor/:mentorId/students', protectTeacher, teachersControllers.addStudentToMentorGroup);

router.post('/:id/payroll', protectTeacher, teachersControllers.addPayrollEntry);
router.patch('/:id/payroll/:payId', protectTeacher, teachersControllers.updatePayrollStatus);

module.exports = router;