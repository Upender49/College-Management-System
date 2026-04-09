const Upload = require('../models/upload.models');
const { uploadFileToCloud, deleteFileFromCloudinary } = require('../utils/cloudinary.utils');

// {
//   fieldname: 'file',
//   originalname: 'activity_diagram.png',
//   encoding: '7bit',
//   mimetype: 'image/png',
//   destination: 'C:\\Users\\Admin\\Desktop\\ECollege\\AI-College-ERP\\Backend\\uploads',
//   filename: 'activity_diagram-25.png',
//   path: 'C:\\Users\\Admin\\Desktop\\ECollege\\AI-College-ERP\\Backend\\uploads\\activity_diagram-25.png',
//   size: 21590
// }

exports.createUpload = async (req, res) => {
    try {
        const cloudResponse = await uploadFileToCloud(req.file.path);
        const type = req.file.mimetype.split('/');
        const storeData = {
            file_name: req.file.filename,
            file_url: cloudResponse.url,
            file_size: req.file.size,
            original_name: req.file.originalname,
            format: type[type.length - 1],
            college: req.params.college,
            user_type: req.body.type,
            user_id: req.body.id
        }
        console.log(req.body);
        console.log(req.file);
        try {
             const upload = await Upload.create(storeData);
        res.status(201).send({status: true, upload});
        }catch(e) {
            await deleteFileFromCloudinary(storeData.file_url);
            console.log(error);
        res.status(400).json({ status: false, error: error.message });
        }
    } catch (error) {
        console.log(error);
        res.status(400).json({ status: false, error: error.message });
    }
};

exports.getAllUploads = async (req, res) => {
    try {
        const uploads = await Upload.find()
            .populate('college user_id');
        res.status(200).json(uploads);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.getUploadById = async (req, res) => {
    try {
        const upload = await Upload.findById(req.params.id)
            .populate('college user_id');
        if (!upload) return res.status(404).json({ message: "File record not found" });
        res.status(200).json(upload);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.getUploadsByUser = async (req, res) => {
    try {
        const uploads = await Upload.find({
            user_id: req.params.userId,
            user_type: req.params.userType
        });
        res.status(200).json(uploads);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.getUploadsByCollege = async (req, res) => {
    try {
        const uploads = await Upload.find({ college: req.params.collegeId });
        res.status(200).json(uploads);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.updateUploadDetails = async (req, res) => {
    try {
        const upload = await Upload.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );
        if (!upload) return res.status(404).json({ message: "File record not found" });
        res.status(200).json(upload);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

exports.deleteUpload = async (req, res) => {
    try {
        const upload = await Upload.findById(req.params.id);
        if (!upload) return res.status(404).json({ message: "File record not found" });
        await deleteFileFromCloudinary(upload.file_url);
        res.status(200).json({ message: "File record deleted successfully" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};