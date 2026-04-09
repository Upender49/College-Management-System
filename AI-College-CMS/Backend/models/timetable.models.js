const mongoose = require('mongoose');

const timetableSchema =new mongoose.Schema({
    from: Date,
    to: Date,
    dept: String,
    section: String,
    batch: {
        from: Number,
        to: Number
    },
    sem_number: Number,
    college: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'college'
    },
    day_by_day: [{
        instructions: String, 
        day: {
            type: String,
            enum: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']
        },
        times: [{
            from_time: String,
            to_time: String,
            class_type: {
                type: String,
                enum: ['theory' , 'lab' , 'lunch' , 'break' , 'sports' , 'mentor' , 'placements' , 'others', 'online' , 'professional elective' , 'optional elective', 'minor theory' , 'minor lab']
            },
            description: String,
            room_no: Number,
            block: String,
        }]
    }],
},{timestamps: true});

module.exports = mongoose.model('Timetable' , timetableSchema);

