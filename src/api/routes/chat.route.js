const express = require('express');
const controller = require('../controllers/chat.controller');
const { authenticateToken } = require('../middlewares/auth');

const router = express.Router();

router.route('/messages/:roomId')
  .get(authenticateToken, controller.getMessages)
  .post(authenticateToken, controller.sendMessage);

module.exports = router;
