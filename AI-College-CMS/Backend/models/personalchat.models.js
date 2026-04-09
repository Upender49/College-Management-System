const mongoose = require('mongoose');

const personalChatSchema = new mongoose.Schema({
  user_type: {
    type: String,
    enum: ['admin', 'student', 'teacher']
  },
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    refPath: 'user_type'
  },
  chat_history_me: [{
    date: Date,
    text: String,
    upload: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'upload'
    },
  }],
  chat_history_others: [{
    user_type: {
      type: String,
      enum: ['admin', 'student', 'teacher']
    },
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      refPath: 'user_type'
    },
    date: Date,
    text: String,
    upload: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'upload'
    },
  }],
  college: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'college'
  },
});

module.exports = mongoose.model('personalchat', personalChatSchema);
