const express = require('express');
const router = express.Router({mergeParams: true});
const chatControllers = require('../controllers/chat.controllers');

router.get('/participants', chatControllers.getParticipants);
router.get('/sessions/user/:userId', chatControllers.getUserSessions);
router.get('/sessions/:id', chatControllers.getSessionById);
router.post('/sessions', chatControllers.createSession);
router.patch('/sessions/:id', chatControllers.updateSession);
router.post('/sessions/:id/messages', chatControllers.addMessageToSession);

module.exports = router;
