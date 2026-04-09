const express = require('express');
const router = express.Router({mergeParams: true});
const subjectsControllers = require('../controllers/subject.controllers');
const { protectAdmin } = require('../middlewares/admin.auth.middlewares');
const { protectAny } = require('../middlewares/central.auth.middlewares');

router.post('/', protectAdmin,subjectsControllers.createSubject);
router.get('/', protectAny, subjectsControllers.getAllSubjects);
router.get('/:id',protectAny ,subjectsControllers.getSubjectById);
router.get('/dept/:dept', protectAny,subjectsControllers.getSubjectsByDept);
router.get('/college/:collegeId', protectAny,subjectsControllers.getSubjectsByCollege);
router.get('/teacher/:id', protectAny,subjectsControllers.getSubjectByTeacher);
router.put('/:id', protectAdmin,subjectsControllers.updateSubject);
router.delete('/:id', protectAdmin,subjectsControllers.deleteSubject);

module.exports = router;