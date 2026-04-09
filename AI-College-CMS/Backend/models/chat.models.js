const mongoose = require('mongoose');

const chatMessageSchema = new mongoose.Schema({
  sender: {
    user_type: {
      type: String,
      enum: ['admin', 'student', 'teacher'],
      required: true,
    },
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      refPath: 'sender.user_type'
    },
    name: String,
    avatar: String
  },
  text: String,
  type_media: {
    type: String,
    enum: ['img', 'video', 'audio', 'doc', 'text'],
    default: 'text'
  },
  url: String,
  caption: String,
  upload_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'upload'
  },
  replyTo: {
    messageId: {
      type: mongoose.Schema.Types.ObjectId
    },
    text: String,
    type_media: String,
    url: String,
    caption: String,
    upload_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'upload'
    },
    sender: {
      type: Object,
      default: null
    }
  },
  forwardedFrom: {
    originalChatId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'chat'
    },
    messageId: {
      type: mongoose.Schema.Types.ObjectId
    },
    originalSender: {
      type: Object,
      default: null
    },
    text: String,
    type_media: String,
    url: String,
    caption: String,
    upload_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'upload'
    }
  },
  date: {
    type: Date,
    default: Date.now
  }
});

const participantSchema = new mongoose.Schema({
  user_type: {
    type: String,
    enum: ['admin', 'student', 'teacher'],
    required: true
  },
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    refPath: 'participants.user_type'
  },
  name: String,
  avatar: String,
  role: String,
  roll_no: String,
  status: {
    type: String,
    enum: ['online', 'offline'],
    default: 'offline'
  }
}, { _id: false });

const chatSchema = new mongoose.Schema({
  college: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'college',
    required: true
  },
  isGroup: {
    type: Boolean,
    default: false
  },
  name: String,
  avatar: String,
  createdBy: participantSchema,
  participants: [participantSchema],
  messages: [chatMessageSchema],
  lastMessage: {
    text: String,
    senderName: String,
    date: Date
  },
  unreadCount: {
    type: Number,
    default: 0
  },
  isFavorite: {
    type: Boolean,
    default: false
  },
  isImportant: {
    type: Boolean,
    default: false
  }
}, { timestamps: true });

module.exports = mongoose.model('chat', chatSchema);
