const mongoose = require('mongoose');

const uploadAssignmentSchema = new mongoose.Schema({
  college: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'college',
    required: true
  },
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'student',
    required: true
  },
  assignment: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'createassignment',
    required: true
  },
  upload: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'upload',
    required: true
  },
  status: {
    type: String,
    enum: ['submitted', 'pending', 'graded', 'rejected'],
    default: 'submitted'
  },
  marks: {
    type: Number,
    default: null
  },
  remarks: {
    type: String,
    default: ''
  },
  submittedAt: {
    type: Date,
    default: Date.now
  }
}, { timestamps: true });

module.exports = mongoose.model('uploadassignment', uploadAssignmentSchema);
