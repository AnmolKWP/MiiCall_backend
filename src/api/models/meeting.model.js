const mongoose = require('mongoose');

const meetingSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String },
  date: { type: String, required: true },
  time: { type: String, required: true },
  duration: { type: String },
  type: { type: String, enum: ['Online', 'Offline'], default: 'Online' },
  image: { type: String },
  creator: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  participants: [{ type: mongoose.Schema.Types.Mixed }],
  meetingCode: { type: String, unique: true },
  passcode: { type: String },
  startTimestamp: { type: Number },
}, { timestamps: true });

module.exports = mongoose.model('Meeting', meetingSchema);
