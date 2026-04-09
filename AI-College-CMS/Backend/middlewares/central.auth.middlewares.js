const jwt = require('jsonwebtoken');
const Admin = require('../models/admin.models');
const Student = require('../models/student.models');
const Teacher = require('../models/teacher.models');

const protectAny = async (req, res, next) => {
    let token;
    let {college, type, id} = req.params; 

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        try {
            token = req.headers.authorization.split(' ')[1];
            const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');

            // Attempt to find the user in all three collections
           if(type === 's') {
        const student = await Student.findById(decoded.id).select('-password');
        if (student) {
          req.foundData = student;
          next();
        }else {
          return res.status(401).send({ message: 'Not authorized: User not found', status: false, });
        }
      }else if(type === 't') {
        const teacher = await Teacher.findById(decoded.id).select('-password');
        console.log(teacher);
        if (teacher) {
          req.foundData = teacher;
          next();
        }else {
          return res.status(401).send({ message: 'Not authorized: User not found', status: false, });
        }
      }else if(type === 'a') {
        const admin = await Admin.findById(decoded.id).select('-password');
        if (admin) {
          req.foundData = admin;
          next();
        }else {
          return res.status(401).send({ message: 'Not authorized: User not found', status: false, });
        }
      }else {
        return res.status(401).send({ message: 'Not authorized: User not found', status: false, });
      }

        } catch (error) {
            return res.status(401).json({ message: 'Not authorized: Token failed' });
        }
    }

    if (!token) {
        return res.status(401).json({ message: 'Not authorized: No token provided' });
    }
};

module.exports = { protectAny };