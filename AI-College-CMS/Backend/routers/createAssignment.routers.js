const express = require("express");
const router = express.Router({mergeParams:  true});

const {
    createAssignment,
    getAssignments,
    getAssignmentById,
    updateAssignment,
    deleteAssignment,
    getAssignmentsByStudent
} = require("../controllers/createAssignment.controllers");

const { protectTeacher } = require('../middlewares/teacher.auth.middlewares');
const { protectAny } = require('../middlewares/central.auth.middlewares');

router.get("/all/:id", protectTeacher, getAssignments);
router.get("/student/:type/:id", protectAny, getAssignmentsByStudent);
router.get("/:type/:id", protectAny, getAssignmentById);

router.post("/create", protectTeacher, createAssignment);
router.put("/:id", protectTeacher, updateAssignment);

router.delete("/:id", protectTeacher, deleteAssignment);

module.exports = router;