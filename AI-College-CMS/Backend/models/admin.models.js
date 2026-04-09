const mongoose = require('mongoose');

const adminSchema = new mongoose.Schema({
  first_name: String,
  last_name: String,
  date_of_birth: Date,
  roll_no: String,
  password: String,
  gender: {
    type: String,
    enum: ['male' , 'female' , 'others']
  },
  dept: String,
  college_email: String,
  personal_email: String,
  phone_number: String,
  otps: [String],
  profile: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'upload'
  },
  position: {
    type: String,
    enum: ['placement' , 'office', 'others'],
  },
  room_no: String,
  block: String,
  college: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'college'
  },
  attendance: [
    {
      date: Date,
      status: {
        type: String,
        enum: ['present' , 'absent']
      },
    },
  ],
  joining: Date,
  status: {
    type: String,
    enum: ['active' , 'not active'],
  },
  salary: String,
  paying: [
    {
      year: String,
      month: String,
      status: {
        type: String,
        enum: ['paid' , 'not paid' , 'deined'],
      },
    },
  ],
  address_line_1 : String,
  address_line_2 : String,
  
},{timestamps: true});

module.exports = mongoose.model('admin' , adminSchema);