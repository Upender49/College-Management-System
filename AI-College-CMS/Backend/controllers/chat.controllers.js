const mongoose = require('mongoose');
const Chat = require('../models/chat.models');
const Student = require('../models/student.models');
const Teacher = require('../models/teacher.models');
const Admin = require('../models/admin.models');

const buildDisplayName = (user) => {
  if (!user) return 'Unknown';
  return `${user.first_name || ''} ${user.last_name || ''}`.trim() || user.college_email || user.personal_email || 'Unknown';
};

const buildAvatarUrl = (user) => {
  if (!user) return 'https://api.dicebear.com/7.x/avataaars/svg?seed=unknown';
  return `https://api.dicebear.com/7.x/avataaars/svg?seed=${user._id}`;
};

const formatParticipant = (user, userType) => ({
  user_type: userType,
  user_id: user._id,
  name: buildDisplayName(user),
  avatar: buildAvatarUrl(user),
  role: userType,
  roll_no: user.roll_no || '',
  status: 'offline'
});

exports.getParticipants = async (req, res) => {
  try {
    const { college } = req.params;
    const [students, teachers, admins] = await Promise.all([
      Student.find({ college }).select('first_name last_name college_mail personal_mail profile roll_no'),
      Teacher.find({ college }).select('first_name last_name college_email personal_email profile roll_no'),
      Admin.find({ college }).select('first_name last_name college_email personal_email profile roll_no'),
    ]);

    const participants = [
      ...students.map(user => formatParticipant(user, 'student')),
      ...teachers.map(user => formatParticipant(user, 'teacher')),
      ...admins.map(user => formatParticipant(user, 'admin')),
    ];

    participants.sort((a, b) => a.name.localeCompare(b.name));
    console.log(participants);
    res.status(200).json(participants);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getUserSessions = async (req, res) => {
  try {
    const { college, userId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ error: 'Invalid userId' });
    }
    const sessions = await Chat.find({
      college,
      'participants.user_id': userId
    }).lean();

    res.status(200).json(sessions);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getSessionById = async (req, res) => {
  try {
    const { college, id } = req.params;
    const session = await Chat.findOne({ _id: id, college }).lean();
    if (!session) {
      return res.status(404).json({ message: 'Chat session not found' });
    }
    res.status(200).json(session);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.createSession = async (req, res) => {
  try {
    const { college } = req.params;
    const { participants, isGroup, name, avatar, createdBy } = req.body;
    if (!Array.isArray(participants) || participants.length < 2) {
      return res.status(400).json({ error: 'A chat session requires at least two participants.' });
    }

    const session = await Chat.create({
      college,
      isGroup: Boolean(isGroup),
      name: name || (participants.length === 2 ? participants.map(p => p.name).join(' & ') : 'Group chat'),
      avatar: avatar || '',
      createdBy: createdBy || participants[0],
      participants,
      messages: [],
      lastMessage: {}
    });

    res.status(201).json(session);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.updateSession = async (req, res) => {
  try {
    const { id } = req.params;
    const updateFields = {};
    const { isFavorite, isImportant, name, avatar, participants } = req.body;
    if (typeof isFavorite === 'boolean') updateFields.isFavorite = isFavorite;
    if (typeof isImportant === 'boolean') updateFields.isImportant = isImportant;
    if (typeof name === 'string') updateFields.name = name;
    if (typeof avatar === 'string') updateFields.avatar = avatar;
    if (Array.isArray(participants)) updateFields.participants = participants;

    const chat = await Chat.findByIdAndUpdate(id, updateFields, { new: true, runValidators: true });
    if (!chat) {
      return res.status(404).json({ message: 'Chat session not found' });
    }
    res.status(200).json(chat);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.addMessageToSession = async (req, res) => {
  try {
    const { id } = req.params;
    const { sender, text, type_media, url, caption, upload_id, replyTo, forwardedFrom } = req.body;
    const newMessage = {
      sender,
      text,
      type_media,
      url,
      caption,
      upload_id,
      replyTo: replyTo || null,
      forwardedFrom: forwardedFrom || null,
      date: new Date()
    };
    const chat = await Chat.findByIdAndUpdate(
      id,
      {
        $push: { messages: newMessage },
        $set: {
          lastMessage: {
            text,
            senderName: sender?.name || 'Unknown',
            date: newMessage.date
          }
        }
      },
      { new: true, runValidators: true }
    );
    if (!chat) {
      return res.status(404).json({ message: 'Chat session not found' });
    }
    res.status(200).json(chat);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
