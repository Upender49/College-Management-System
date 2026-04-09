const Teacher = require('../models/teacher.models');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
require('dotenv').config();

exports.createTeacher = async (req, res) => {
    try {
        if (req.body.password) {
            req.body.password = await bcrypt.hash(req.body.password, 10);
        }
        const teacher = await Teacher.create(req.body);
        res.status(201).json(teacher);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

exports.getAllTeachers = async (req, res) => {
    try {
        const teachers = await Teacher.find();
        res.status(200).json(teachers);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.getTeacherById = async (req, res) => {
    try {
        const teacher = await Teacher.findById(req.params.id);
        if (!teacher) return res.status(404).json({ message: "Teacher not found" });
        res.status(200).json(teacher);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.updateTeacherProfile = async (req, res) => {
    try {
        if (req.body.password) delete req.body.password;
        const teacher = await Teacher.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.status(200).json(teacher);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

exports.deleteTeacher = async (req, res) => {
    try {
        await Teacher.findByIdAndDelete(req.params.id);
        res.status(200).json({ message: "Teacher deleted" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.addSubjectHandle = async (req, res) => {
    try {
        const teacher = await Teacher.findByIdAndUpdate(
            req.params.id,
            { $push: { subjects_handle: req.body } },
            { new: true }
        );
        res.status(200).json(teacher);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

exports.updateSubjectDates = async (req, res) => {
    try {
        const teacher = await Teacher.findOneAndUpdate(
            { _id: req.params.id, "subjects_handle._id": req.params.handleId },
            { $set: { "subjects_handle.$.subject.dates": req.body.dates } },
            { new: true }
        );
        res.status(200).json(teacher);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

exports.addAttendanceRecord = async (req, res) => {
    try {
        const teacher = await Teacher.findByIdAndUpdate(
            req.params.id,
            { $push: { attendance: req.body } },
            { new: true }
        );
        res.status(200).json(teacher);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

exports.addMentorGroup = async (req, res) => {
    try {
        const teacher = await Teacher.findByIdAndUpdate(
            req.params.id,
            { $push: { mentor_to: req.body } },
            { new: true }
        );
        res.status(200).json(teacher);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

exports.addStudentToMentorGroup = async (req, res) => {
    try {
        const teacher = await Teacher.findOneAndUpdate(
            { _id: req.params.id, "mentor_to._id": req.params.mentorId },
            { $addToSet: { "mentor_to.$.students": req.body.student_id } },
            { new: true }
        );
        res.status(200).json(teacher);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

exports.addPayrollEntry = async (req, res) => {
    try {
        const teacher = await Teacher.findByIdAndUpdate(
            req.params.id,
            { $push: { paying: req.body } },
            { new: true }
        );
        res.status(200).json(teacher);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

exports.updatePayrollStatus = async (req, res) => {
    try {
        const teacher = await Teacher.findOneAndUpdate(
            { _id: req.params.id, "paying._id": req.params.payId },
            { $set: { "paying.$.status": req.body.status } },
            { new: true }
        );
        res.status(200).json(teacher);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

exports.login = async (req, res) => {
    const { college, email, password , remember} = req.body;
    console.log(req.body)

    if (college.trim() === '' || email.trim() === '' || password === '') {
        res.status(401).json({ message: 'Feilds are missing' });
        return;
    }

    try {

        const result = await Teacher.findOne({ college, college_email: email });
        if (!result) {
            res.status(401).json({ message: 'Details Not Found' });
            return;
        }

        const passwordStatus = await bcrypt.compare(password, result.password);
        console.log(passwordStatus);
        if (!passwordStatus) {
            res.status(402).json({ message: "Incorrect Credentials" , status: false });
        } else {
            console.log(result);
            // const emailResult = await studentOpt(result);
            const emailResult = 5;
            if (emailResult !== 0) {
                // const oldOpts = result.otps;
                // oldOpts.push(emailResult);
                // await Teacher.updateOne({ _id: result._id }, { otps: oldOpts });
                res.status(200).json({ status: true , email: result.college_email , id: result._id});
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
    if (id === '' || id === undefined) {
        res.status(401).json({ message: 'Feilds are missing' });
        return;
    }
    try {
        const result = await Teacher.findOne({ college, college_email: email });
        if (!result) {
            res.status(401).json({ message: 'Details Not Found' });
            return;
        }
        const oldOpts = result.otps;
        if(oldOpts.length !==0)
            oldOpts.pop();
        await Teacher.updateOne({ _id: id }, { otps: oldOpts });
        res.status(200).json({message: "Otp Deleted!" , status: true});
    }catch(e) {
        res.status(400).json({ error: error.message , status: false});
    }
}

exports.resendOpt = async (req, res) => {
    const { college, id } = req.body;
    if (id === '' || id === undefined) {
        res.status(401).json({ message: 'Feilds are missing' });
        return;
    }
    try {
        const result = await Teacher.findOne({ college, college_email: email });
        if (!result) {
            res.status(401).json({ message: 'Details Not Found' });
            return;
        }
        const emailResult = await studentOpt(result);
        if (emailResult !== 0) {
            const oldOpts = result.otps;
            oldOpts.push(emailResult);
            await Teacher.updateOne({ _id: id }, { otps: oldOpts });
            res.status(200).json({ status: true });
        } else {
            res.status(500).json({ status: false});
        }
    }catch(e) {
        res.status(400).json({ error: error.message ,status: false});
    }
}

exports.loginotp = async (req, res) => {
    const { id, otp,remember } = req.body;
    if (otp.trim() === '' || !id) {
        res.status(401).json({ message: 'Feilds are missing' });
        return;
    }
    try {
        const otpNumber = Number(otp);
        const find = await Teacher.findById({ _id: id });
        if (!find) {
            res.status(404).json({ message: "Student Not Found" });
        }
        if (find.otps.includes(otpNumber)) {
            // const newOtp = find.otps.filter((otp) => otpNumber !== otp);
            // await Teacher.updateOne({ _id: id }, { otps: newOtp });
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