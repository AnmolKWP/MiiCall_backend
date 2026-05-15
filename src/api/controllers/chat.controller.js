const Message = require('../models/message.model');

exports.getMessages = async (req, res, next) => {
  try {
    const messages = await Message.find({ meetingId: req.params.roomId }).sort({ createdAt: 1 });
    res.json(messages);
  } catch (error) {
    res.status(500).json({ error: 'Error fetching messages' });
  }
};

exports.sendMessage = async (req, res, next) => {
  try {
    const { sender, text } = req.body;
    const message = new Message({
      meetingId: req.params.roomId,
      sender,
      text
    });
    await message.save();
    res.status(201).json(message);
  } catch (error) {
    res.status(400).json({ error: 'Error sending message' });
  }
};
