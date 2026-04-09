const mongoose = require('mongoose');

const academicSchema = new mongoose.Schema({
  student_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'student'
  },
  branch: String,
  section: String,
  aca_type: {
    type: String,
    enum: ['major', 'minor'],
  },
  batch: {
    from: String,
    to: String
  },
  years: [
    {
      semesters: [{
        number: Number,
        date: {
          from : Date,
          to: Date,
        },
        registerd_subjects: [{
          type: mongoose.Schema.Types.ObjectId,
          ref: 'subject'
        }],
      }],
      mentor : {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'teacher'
      },
    }
  ],

  college: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'college'
  },

  
},{timestamps: true});


module.exports = mongoose.model('academic' , academicSchema);