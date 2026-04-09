const { studentOpt } = require('../mails/student.mails');
const Student = require('../models/student.models');
const jwt = require('jsonwebtoken');
require('dotenv').config();
const bcrypt = require('bcrypt');
const Academic = require('../models/academic.models');

exports.createStudent = async (req, res) => {
    try {
        if (req.body.password) {
            req.body.password = await bcrypt.hash(req.body.password, 10);
        }
        const student = await Student.create(req.body);
        res.status(201).json(student);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

exports.getAssignStudentsWithFilters = async (req,res) => {
    const {course, batch, sem, branch, section} = req.body;
    try {
        const filter = {};

        // Build filter object based on provided parameters
        if (branch) filter.branch = branch;
        if (section) filter.section = section;
        
        // Handle batch filter (batch format: "2022-2026")
        if (batch) {
            const batchParts = batch.split('-').map(p => p.trim());
            if (batchParts.length === 2) {
                filter['batch.from'] = batchParts[0];
                filter['batch.to'] = batchParts[1];
            }
        }
        
        // Handle semester filter (search in years.semesters.number)
        if (sem) {
            filter['years.semesters.number'] = Number(sem);
        }
        console.log(filter);

        // Find academic records matching the filters
        const academicRecords = await Academic.find(filter)
            .populate({
                path: 'student_id',
            });
        console.log(academicRecords);

        // Extract and format student data
        const students = academicRecords
            .filter(record => record.student_id) // Ensure student exists
            .map(record => ({
                _id: record.student_id._id,
                first_name: record.student_id.first_name,
                last_name: record.student_id.last_name,
                roll_no: record.student_id.roll_no,
                college_mail: record.student_id.college_mail,
                branch: record.branch,
                section: record.section,
                batch: `${record.batch.from}-${record.batch.to}`,
                academic_id: record._id
            }));

        res.status(200).json(students);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
}

exports.getAllStudents = async (req, res) => {
    try {
        const students = await Student.find()
            .populate('profile college academic results uploads events_registered ai_chat');
        res.status(200).json(students);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.getStudentById = async (req, res) => {
    // console.log(req.params.id);
    try {
        const student = await Student.findOne({_id: req.params.id});
        if (!student) return res.status(404).json({ message: "Student not found" });
        res.status(200).json(student);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.updateStudentProfile = async (req, res) => {
    try {
        if (req.body.password) delete req.body.password;
        const student = await Student.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.status(200).json(student);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

exports.deleteStudent = async (req, res) => {
    try {
        await Student.findByIdAndDelete(req.params.id);
        res.status(200).json({ message: "Student deleted" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.registerForEvent = async (req, res) => {
    try {
        const student = await Student.findByIdAndUpdate(
            req.params.id,
            { $addToSet: { events_registered: req.body.event_id } },
            { new: true }
        );
        res.status(200).json(student);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

exports.unregisterFromEvent = async (req, res) => {
    try {
        const student = await Student.findByIdAndUpdate(
            req.params.id,
            { $pull: { events_registered: req.params.eventId } },
            { new: true }
        );
        res.status(200).json(student);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

exports.addAiChatSession = async (req, res) => {
    try {
        const student = await Student.findByIdAndUpdate(
            req.params.id,
            { $push: { ai_chat: req.body.chat_id } },
            { new: true }
        );
        res.status(200).json(student);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

exports.updateAcademicReference = async (req, res) => {
    try {
        const student = await Student.findByIdAndUpdate(
            req.params.id,
            { academic: req.body.academic_id },
            { new: true }
        );
        res.status(200).json(student);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

exports.login = async (req, res) => {
    const { email, password , remember} = req.body;
    const {college} = req.params;
    // console.log(req.body)
    // console.log(req.params)

    if (college === null || college === undefined || email.trim() === '' || password === '') {
        res.status(401).json({ message: 'Feilds are missing' });
        return;
    }

    try {

        const result = await Student.findOne({ college, college_mail: email });
        if (!result) {
            res.status(401).json({ message: 'Details Not Found' });
            return;
        }

        const passwordStatus = await bcrypt.compare(password, result.password);
        // console.log(passwordStatus);
        if (!passwordStatus) {
            res.status(401).json({ message: "Incorrect Credentials" , status: false });
        } else {
            // console.log(result);
            // const emailResult = await studentOpt(result);
            const emailResult = 5;
            if (emailResult !== 0) {
                // const oldOpts = result.otps;
                // oldOpts.push(emailResult);
                // await Student.updateOne({ _id: result._id }, { otps: oldOpts });
                res.status(200).json({ status: true , id: result._id , email: result.college_mail});
            } else {
                res.status(500).json({ status: false });
            }
        }
    } catch (e) {
        console.log(e);
        res.status(400).json({ error: e.message , status: false});
    }
}

exports.removeOpt = async (req,res) => {
    const { id, resend } = req.body;
    const {college} = req.params;
    if (id === '' || id === undefined) {
        res.status(401).json({ message: 'Feilds are missing' });
        return;
    }
    try {
        const result = await Student.findOne({ college, college_mail: email });
        if (!result) {
            res.status(401).json({ message: 'Details Not Found' });
            return;
        }
        const oldOpts = result.otps;
        if(oldOpts.length !==0)
            oldOpts.pop();
        await Student.updateOne({ _id: id }, { otps: oldOpts });
        res.status(200).json({message: "Otp Deleted!" , status: true});
    }catch(e) {
        res.status(400).json({ error: error.message , status: false});
    }
}

exports.resendOpt = async (req, res) => {
    const { id } = req.body;
    const {college} = req.params;
    if (id === '' || id === undefined) {
        res.status(401).json({ message: 'Feilds are missing' });
        return;
    }
    try {
        const result = await Student.findOne({ college, college_mail: email });
        if (!result) {
            res.status(401).json({ message: 'Details Not Found' });
            return;
        }
        const emailResult = await studentOpt(result);
        if (emailResult !== 0) {
            const oldOpts = result.otps;
            oldOpts.push(emailResult);
            await Student.updateOne({ _id: id }, { otps: oldOpts });
            res.status(200).json({ status: true });
        } else {
            res.status(500).json({ status: false});
        }
    }catch(e) {
        res.status(400).json({ error: error.message ,status: false});
    }
}

exports.loginotp = async (req, res) => {
    const { id, otp, remember} = req.body;
    if (otp.trim() === '' || !id) {
        res.status(401).json({ message: 'Feilds are missing' });
        return;
    }
    try {
        const otpNumber = Number(otp);
        const find = await Student.findOne({ _id: id });
        if (!find) {
            res.status(404).json({ message: "Student Not Found" });
            return ;
        }
        if (find.otps.includes(otpNumber)) {
            // const newOtp = find.otps.filter((otp) => otpNumber !== otp);
            // await Student.updateOne({ _id: id }, { otps: newOtp });
            const token = jwt.sign(
                {
                id: id
                },
                process.env.JWT_SECRET,
                {expiresIn: remember ? '30d' : '1d'}
            );
            res.status(200).json({ message: "User Authorized" , status: true, token});
        } else {
            res.status(404).json({ message: "Invalid Otp" , status: false});
        }
    } catch (e) {
        console.log(e);
        res.status(400).json({ error: error.message , status: false});
    }
}