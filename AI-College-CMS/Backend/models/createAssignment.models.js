const mongoose = require("mongoose");

const createAssignmentSchema = new mongoose.Schema({
    college: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'college'
    },

    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: "teacher"
    },

    assignmentDetails: {
        title: { type: String, required: true },
        subject: { type: mongoose.Schema.Types.ObjectId, ref: 'subject', required: true },
        category: { type: String, required: true }
    },

    targetStudents: {
        course: String,
        batch: String,
        semester: Number,
        branch: String,
        section: String
    },

    assignedStudents: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "students"
        }
    ],

    schedulingScoring: {
        start_date: Date,
        end_date: Date,
        marks: Number
    },

    questionsAttachments: {
        instructions: String,
        file: {
           type: mongoose.Schema.Types.ObjectId,
           ref: 'upload'
        }
    },

    status: {
        type: String,
        enum: [
            "drafted",
            "published",
            "expired",
            "active",
            "completed",
            "allocated_marks"
        ],
        default: "drafted"
    },

    editStatus: {
        type: Boolean,
        default: false
    }

}, { timestamps: true });

module.exports = mongoose.model("createassignment", createAssignmentSchema);