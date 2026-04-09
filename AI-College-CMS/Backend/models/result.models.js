const mongoose = require('mongoose');

const ResultSchema = new mongoose.Schema({
    student_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'student'
    },
    years: [{
        from: Date,
        to: Date,
        semesters: [{
            exam_type: {
                type: String,
                enum: ['internal', 'external', 'lab internal', 'lab external' , 'others'],
            },
            exam_method: {
                type: String,
                enum: ['regular' , 'supplymentary'],
            },
            sem_number: Number,
            date: Date,
            status_view: {
                type: String,
                enum: ['active' , 'not active']
            },
            registerd_subjects: [{
                subject_id: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: 'subject'
                },
                grade: Number,
                marks: Number,
                status: {
                    type: String,
                    enum: ['present' , 'absent']
                }
            }],
            cgpa: Number,
            sgpa: Number
        }]
    }],
    college: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'college'
    },
    
},{timestamps: true});

module.exports = mongoose.model('result', ResultSchema);