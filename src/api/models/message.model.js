const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  meetingId: { type: String, required: true },
  sender: { type: String, required: true },
  text: { type: String, required: true },
  isMe: { type: Boolean, default: false },
}, { timestamps: true });

module.exports = mongoose.model('Message', messageSchema);
