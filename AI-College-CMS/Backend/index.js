const express = require('express');
const http = require('node:http');
const cors = require('cors');
const { Server } = require('socket.io');
const app = express();
const DBConnection = require('./config/database.config');
const academicRouter = require('./routers/academic.routers');
const adminRouter = require('./routers/admin.routers');
const aichatRouter = require('./routers/aichat.routers');
const attendanceRouter = require('./routers/attendance.routers');
const collegeRouter = require('./routers/college.routers');
const eventsRouter = require('./routers/events.routers');
const personalchatRouter = require('./routers/personalchat.routers');
const chatRouter = require('./routers/chat.routers');
const resultRouter = require('./routers/result.routers');
const studentRouter = require('./routers/student.routers');
const subjectRouter = require('./routers/subject.routers');
const teacherRouter = require('./routers/teacher.routers');
const timetableRouter = require('./routers/timetable.routers');
const uploadRouter = require('./routers/upload.routers');
const uploadAssignmentRouter = require('./routers/uploadAssignment.routers');
const verifyRouter = require('./routers/verify.routers');
const { protectAny } = require('./middlewares/central.auth.middlewares');
const cloudinaryConnection = require('./config/cloudinary.config');
const Chat = require('./models/chat.models');
const registerRouter = require('./routers/register.routers');
const uploadRegisterTimeRouter = require('./routers/uploadTimeRegister.routers');
// ─── CMS-Admin migrated routes ────────────────────────────────────────────────
const cmsAdminCollegeRouter = require('./routers/cms-admin.college.routers');
const cmsAdminPortalAdminRouter = require('./routers/cms-admin.portaladmin.routers');
const cmsAdminHelpRouter = require('./routers/cms-admin.help.routers');

require('dotenv').config();
DBConnection();
cloudinaryConnection.configCloudinary();


const PORT = process.env.PORT;

const server = http.createServer(app); //http
const io = new Server(server, {
  cors: {
    //origin: ['https://campusflow-bqqi.onrender.com', 'https://cvr-campusflow.onrender.com']
    origin: ['http://localhost:5173', 'http://localhost:5174', 'http://localhost:5175']
  }
}); // ws
const onlineUsersByCollege = {};
app.use(cors({
  // origin: ['https://campusflow-bqqi.onrender.com', 'https://cvr-campusflow.onrender.com']
  origin: ['http://localhost:5173', 'http://localhost:5174', 'http://localhost:5175']
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/", (req, res) => {
  res.status(200).send("Welcome to AI Integrated ERP Management System.");
});

io.on('connection', (socket) => {
  console.log('A user is connected', socket.id);

  socket.on('register', (payload) => {
    const { collegeId, userId, userType, name, avatar } = payload || {};
    if (!collegeId || !userId) return;

    socket.data = { collegeId, userId, userType, name, avatar };
    socket.join(`college:${collegeId}`);

    onlineUsersByCollege[collegeId] = onlineUsersByCollege[collegeId] || {};
    onlineUsersByCollege[collegeId][userId] = { userType, name, avatar, status: 'online' };

    const currentUsers = Object.entries(onlineUsersByCollege[collegeId]).map(([id, info]) => ({ userId: id, ...info }));
    socket.emit('online-users', currentUsers);
    io.to(`college:${collegeId}`).emit('user-status', { userId, status: 'online', name, avatar, userType });
  });

  socket.on('join-room', ({ collegeId, chatId }) => {
    if (!collegeId || !chatId) return;
    socket.join(`chat:${collegeId}:${chatId}`);
  });

  socket.on('send-message', async (payload) => {
    try {
      const { collegeId, chatId, sender, text, type_media, url, caption, upload_id, replyTo, forwardedFrom } = payload || {};
      if (!collegeId || !chatId || !sender) return;

      const message = {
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

      await Chat.findByIdAndUpdate(chatId, {
        $push: { messages: message },
        $set: {
          lastMessage: {
            text,
            senderName: sender.name || 'Unknown',
            date: message.date
          }
        }
      }, { new: true, runValidators: true });

      socket.to(`chat:${collegeId}:${chatId}`).emit('receive-message', { chatId, ...message });
    } catch (error) {
      console.error('Error saving chat message:', error.message);
    }
  });

  socket.on('typing', ({ collegeId, chatId, userId, name, isTyping }) => {
    if (!collegeId || !chatId || !userId) return;
    socket.to(`chat:${collegeId}:${chatId}`).emit('typing', { chatId, userId, name, isTyping });
  });

  socket.on('disconnect', () => {
    const { collegeId, userId, name, avatar, userType } = socket.data || {};
    if (collegeId && userId) {
      delete onlineUsersByCollege[collegeId]?.[userId];
      io.to(`college:${collegeId}`).emit('user-status', { userId, status: 'offline', name, avatar, userType });
    }
  });
});


app.use("/academic/:college", protectAny, academicRouter);
app.use("/admin/:college", adminRouter);
app.use("/aichat/:college", protectAny, aichatRouter);
app.use("/attendance/:type/:college", protectAny, attendanceRouter);
app.use("/college", collegeRouter);
app.use("/chat/:type/:college", protectAny, chatRouter);
app.use("/events/:college", protectAny, eventsRouter);
app.use("/personalchat/:college", protectAny, personalchatRouter);
app.use("/result/:type/:college", protectAny, resultRouter);
app.use("/student/:college", studentRouter);
app.use("/subject/:college/:type", subjectRouter);
app.use("/teacher/:college", teacherRouter);
app.use("/timetable/:college", protectAny, timetableRouter);
app.use("/upload/:college", uploadRouter);
app.use("/upload-assignment/:type/:college", protectAny, uploadAssignmentRouter);
app.use("/verify/:type/:college", verifyRouter);
app.use("/register", registerRouter);
app.use("/uploads/college/register/time", uploadRegisterTimeRouter);

// ─── CMS-Admin migrated routes (unified backend) ──────────────────────────────
app.use("/api/colleges", cmsAdminCollegeRouter);
app.use("/api/portal-admin", cmsAdminPortalAdminRouter);
app.use("/api/help", cmsAdminHelpRouter);


server.listen(PORT, () => {
  console.log(`Server is started at: http://localhost:${PORT}`);
});

