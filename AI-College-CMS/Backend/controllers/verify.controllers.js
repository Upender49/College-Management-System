const jwt = require('jsonwebtoken');
require('dotenv').config();
const Admin = require('../models/admin.models');
const Student = require('../models/student.models');
const Teacher = require('../models/teacher.models');

const verify = async (req, res) => {
  let {token, college, type} = req.params;
  console.log(token , college ,type);
  if (token) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    
      if(type === 's') {
        const student = await Student.findById(decoded.id).select('-password');
        if (student) {
          return res.status(200).send({ user: student, status: true })
        }else {
          return res.status(401).send({ message: 'Not authorized: User not found', status: false, });
        }
      }else if(type === 't') {
        const teacher = await Teacher.findById(decoded.id).select('-password');
        console.log(teacher);
        if (teacher) {
          return res.status(200).send({ user: teacher, status: true })
        }else {
          return res.status(401).send({ message: 'Not authorized: User not found', status: false, });
        }
      }else if(type === 'a') {
        const admin = await Admin.findById(decoded.id).select('-password');
        if (admin) {
          return res.status(200).send({ user: admin, status: true })
        }else {
          return res.status(401).send({ message: 'Not authorized: User not found', status: false, });
        }
      }else {
        return res.status(401).send({ message: 'Not authorized: User not found', status: false, });
      }
    } catch (error) {
      return res.status(401).send({
        message: 'Not authorized: Token failed',
        status: false,
      });
    }
  }

  if (!token) {
    return res.status(401).json({
      message: 'Not authorized: No token provided',
      status: false,
    });
  }
};

module.exports = { verify };