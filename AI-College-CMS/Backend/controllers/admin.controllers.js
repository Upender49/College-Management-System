const Admin = require('../models/admin.models');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
require('dotenv').config();


exports.createAdmin = async (req, res) => {
    try {
        if (req.body.password) {
            req.body.password = await bcrypt.hash(req.body.password, 10);
        }
        const admin = await Admin.create(req.body);
        res.status(201).json(admin);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};


exports.getAllAdmins = async (req, res) => {
    try {
        const admins = await Admin.find()
            .populate('profile uploads college ai_chat');
        res.status(200).json(admins);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
}


exports.getAdminById = async (req, res) => {
    try {
        const admin = await Admin.findById(req.params.id);
        if (!admin) return res.status(404).json({ message: "Admin not found" });
        res.status(200).json(admin);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.updateAdmin = async (req, res) => {
    try {
        delete req.body.password; 
        const admin = await Admin.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.status(200).json(admin);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};


exports.deleteAdmin = async (req, res) => {
    try {
        await Admin.findByIdAndDelete(req.params.id);
        res.status(200).json({ message: "Admin record deleted" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.addAttendance = async (req, res) => {
    try {
        const admin = await Admin.findByIdAndUpdate(
            req.params.id,
            { $push: { attendance: req.body } },
            { new: true, runValidators: true }
        );
        res.status(200).json(admin.attendance);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};


exports.addPayrollRecord = async (req, res) => {
    try {
        const admin = await Admin.findByIdAndUpdate(
            req.params.id,
            { $push: { paying: req.body } },
            { new: true, runValidators: true }
        );
        res.status(200).json(admin.paying);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

exports.updatePayrollStatus = async (req, res) => {
    const { id, payId } = req.params;
    try {
        const admin = await Admin.findOneAndUpdate(
            { _id: id, "paying._id": payId },
            { $set: { "paying.$.status": req.body.status } },
            { new: true }
        );
        res.status(200).json(admin);
    } catch (error) {
        res.status(400).json({ message: error.message });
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

        const result = await Admin.findOne({ college, college_email: email });
        if (!result) {
            res.status(401).json({ message: 'Details Not Found' });
            return;
        }

        const passwordStatus = await bcrypt.compare(password, result.password);
        console.log(passwordStatus);
        if (!passwordStatus) {
            res.status(401).json({ message: "Incorrect Credentials" , status: false });
        } else {
            console.log(result);
            // const emailResult = await studentOpt(result);
            const emailResult = 5;
            if (emailResult !== 0) {
                // const oldOpts = result.otps;
                // oldOpts.push(emailResult);
                // await Admin.updateOne({ _id: result._id }, { otps: oldOpts });
                res.status(200).json({ status: true , email: result.collegeal_email , id: result._id});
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
        const result = await Admin.findOne({ college, collegeal_email: email });
        if (!result) {
            res.status(401).json({ message: 'Details Not Found' });
            return;
        }
        const oldOpts = result.otps;
        if(oldOpts.length !==0)
            oldOpts.pop();
        await Admin.updateOne({ _id: id }, { otps: oldOpts });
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
        const result = await Admin.findOne({ college, collegeal_email: email });
        if (!result) {
            res.status(401).json({ message: 'Details Not Found' });
            return;
        }
        const emailResult = await studentOpt(result);
        if (emailResult !== 0) {
            const oldOpts = result.otps;
            oldOpts.push(emailResult);
            await Admin.updateOne({ _id: id }, { otps: oldOpts });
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
        const find = await Admin.findById({ _id: id });
        if (!find) {
            res.status(404).json({ message: "Student Not Found" });
        }
        if (find.otps.includes(otpNumber)) {
            // const newOtp = find.otps.filter((otp) => otpNumber !== otp);
            // await Admin.updateOne({ _id: id }, { otps: newOtp });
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