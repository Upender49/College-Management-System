const UploadAssignment = require('../models/uploadAssignment.models');
const Assignment = require('../models/createAssignment.models');
const Upload = require('../models/upload.models');
const Student = require('../models/student.models');
const { deleteFileFromCloudinary } = require('../utils/cloudinary.utils');

exports.createUploadAssignment = async (req, res) => {
  try {
    const { studentId, assignmentId, uploadId } = req.body;
    const { college } = req.params;

    if (!studentId || !assignmentId || !uploadId) {
      return res.status(400).json({ success: false, message: 'studentId, assignmentId and uploadId are required' });
    }

    const [assignment, student, upload] = await Promise.all([
      Assignment.findById(assignmentId),
      Student.findById(studentId),
      Upload.findById(uploadId)
    ]);

    if (!assignment) {
      return res.status(404).json({ success: false, message: 'Assignment not found' });
    }
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }
    if (!upload) {
      return res.status(404).json({ success: false, message: 'Uploaded file not found' });
    }

    const existing = await UploadAssignment.findOne({ assignment: assignmentId, student: studentId });
    if (existing) {
      existing.upload = uploadId;
      existing.submittedAt = new Date();
      existing.status = 'submitted';
      await existing.save();
      const populated = await existing.populate('upload assignment student');
      return res.status(200).json({ success: true, message: 'Assignment upload updated', data: populated });
    }

    const uploadAssignment = await UploadAssignment.create({
      college,
      student: studentId,
      assignment: assignmentId,
      upload: uploadId,
      status: 'submitted'
    });

    const populated = await uploadAssignment.populate('upload assignment student');
    return res.status(201).json({ success: true, message: 'Assignment uploaded successfully', data: populated });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: 'Server Error' });
  }
};

exports.deleteUploadAssignment = async (req, res) => {
  try {
    const { studentId, assignmentId } = req.params;
    const uploadAssignment = await UploadAssignment.findOne({ student: studentId, assignment: assignmentId }).populate('upload');

    if (!uploadAssignment) {
      return res.status(404).json({ success: false, message: 'No upload found for this student and assignment' });
    }

    const upload = await Upload.findById(uploadAssignment.upload);
    if (upload && upload.file_url) {
      await deleteFileFromCloudinary(upload.file_url);
    }

    await Upload.findByIdAndDelete(uploadAssignment.upload);
    await UploadAssignment.deleteOne({ _id: uploadAssignment._id });

    return res.status(200).json({ success: true, message: 'Assignment upload removed successfully' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: 'Server Error' });
  }
};

exports.getUploadsByStudent = async (req, res) => {
  try {
    const { id } = req.params;
    const uploads = await UploadAssignment.find({ student: id })
      .populate('assignment upload');

    return res.status(200).json({ success: true, data: uploads });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: 'Server Error' });
  }
};

exports.getUploadByStudentAndAssignment = async (req, res) => {
  try {
    const { studentId, assignmentId } = req.params;
    const uploadAssignment = await UploadAssignment.findOne({ student: studentId, assignment: assignmentId })
      .populate('upload assignment');

    if (!uploadAssignment) {
      return res.status(404).json({ success: false, message: 'No upload found for this assignment and student' });
    }

    return res.status(200).json({ success: true, data: uploadAssignment });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: 'Server Error' });
  }
};

exports.getUploadsByAssignment = async (req, res) => {
  try {
    const { id } = req.params;
    const uploads = await UploadAssignment.find({ assignment: id })
      .populate('student upload');

    return res.status(200).json({ success: true, data: uploads });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: 'Server Error' });
  }
};
