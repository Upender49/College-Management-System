const Assignment = require("../models/createAssignment.models");
const UploadAssignment = require("../models/uploadAssignment.models");

// ✅ CREATE
exports.createAssignment = async (req, res) => {
    try {
        const { college } = req.params;

        const data = req.body;

        const newAssignment = await Assignment.create({
            ...data,
            collegeId: college,
            createdBy: req.foundData.id
        });

        return res.status(201).json({
            success: true,
            message: "Assignment created successfully",
            data: newAssignment
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({ success: false, message: "Server Error" });
    }
};


// ✅ GET ALL
exports.getAssignments = async (req, res) => {
    try {
        const { id } = req.params;

        const assignments = await Assignment.find({ createdBy: id }).populate('questionsAttachments.file createdBy  assignmentDetails.subject');

        return res.status(200).json({
            success: true,
            data: assignments
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({ success: false });
    }
};

// ✅ GET ASSIGNMENTS ASSIGNED TO A STUDENT
exports.getAssignmentsByStudent = async (req, res) => {
    try {
        const { id } = req.params;

        const [assignments, uploads] = await Promise.all([
            Assignment.find({ assignedStudents: id })
                .populate('questionsAttachments.file createdBy  assignmentDetails.subject')
                .lean(),
            UploadAssignment.find({ student: id }).populate('upload').lean()
        ]);

        const uploadMap = new Map(uploads.map((upload) => [upload.assignment.toString(), upload]));
        const enhancedAssignments = assignments.map((assignment) => ({
            ...assignment,
            studentUpload: uploadMap.get(assignment._id.toString()) || null
        }));

        return res.status(200).json({
            success: true,
            data: enhancedAssignments
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ success: false, message: 'Server Error' });
    }
};


// ✅ GET ONE
exports.getAssignmentById = async (req, res) => {
    try {
        const { id } = req.params;

        const assignment = await Assignment.findById(id).populate('questionsAttachments.file createdBy  assignmentDetails.subject');

        if (!assignment) {
            return res.status(404).json({
                success: false,
                message: "Assignment not found"
            });
        }

        return res.status(200).json({
            success: true,
            data: assignment
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({ success: false });
    }
};


// ✅ UPDATE
exports.updateAssignment = async (req, res) => {
    try {
        const { id } = req.params;

        const updated = await Assignment.findByIdAndUpdate(
            id,
            {
                ...req.body,
                editStatus: true
            },
            { new: true }
        );

        if (!updated) {
            return res.status(404).json({
                success: false,
                message: "Assignment not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Assignment updated",
            data: updated
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({ success: false });
    }
};


// ✅ DELETE (HARD DELETE)
exports.deleteAssignment = async (req, res) => {
    try {
        const { id } = req.params;

        const deleted = await Assignment.findByIdAndDelete(id);

        if (!deleted) {
            return res.status(404).json({
                success: false,
                message: "Assignment not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Assignment deleted permanently"
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({ success: false });
    }
};