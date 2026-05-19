const Meeting = require('../models/meeting.model');
const mongoose = require('mongoose');

exports.create = async (req, res, next) => {
  try {
    console.log('📅 Incoming Meeting Creation Request:', req.body);
    const { title, description, date, time, duration, type, image, userId, meetingCode: providedCode, passcode: providedPass, startTimestamp } = req.body;
    
    const meetingCode = providedCode || Math.random().toString(36).substring(2, 8).toUpperCase();
    const passcode = providedPass || Math.floor(100000 + Math.random() * 900000).toString();

    // Check if meeting with this code already exists
    const existingMeeting = await Meeting.findOne({ meetingCode });
    if (existingMeeting) {
      // If it's the same creator, just return the existing meeting details
      if (userId && existingMeeting.creator && existingMeeting.creator.toString() === userId.toString()) {
        return res.json({
          message: "Rejoining existing meeting",
          id: existingMeeting._id,
          meetingCode: existingMeeting.meetingCode,
          passcode: existingMeeting.passcode
        });
      } else {
        return res.status(400).json({ error: "Meeting code already in use. Please generate a new one." });
      }
    }

    const meeting = new Meeting({
      title,
      description,
      date,
      time,
      duration,
      type,
      image,
      creator: (userId && mongoose.Types.ObjectId.isValid(userId)) ? userId : undefined,
      meetingCode,
      passcode,
      startTimestamp
    });

    await meeting.save();
    res.json({
      message: "Meeting scheduled successfully",
      id: meeting._id,
      meetingCode,
      passcode
    });
  } catch (error) {
    console.error('❌ Meeting Creation Error:', error);
    res.status(400).json({ error: error.message });
  }
};

exports.list = async (req, res, next) => {
  try {
    const { date, userId } = req.query;
    let query = {};
    
    if (date) query.date = date;
    if (userId) query.creator = userId;
    
    // Sort by date then time
    const meetings = await Meeting.find(query).sort({ date: 1, time: 1 });
    res.json(meetings);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

exports.upcoming = async (req, res, next) => {
  try {
    const { userId } = req.query;
    const today = new Date().toISOString().split('T')[0];
    
    let query = { date: { $gte: today } };
    if (userId) query.creator = userId;
    
    const meetings = await Meeting.find(query).sort({ date: 1, time: 1 });
    res.json(meetings);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

exports.validate = async (req, res, next) => {
  try {
    const { meetingCode, passcode } = req.body;
    const meeting = await Meeting.findOne({ meetingCode });
    
    if (!meeting) {
      return res.status(404).json({ error: "Meeting not found" });
    }
    
    if (meeting.passcode && meeting.passcode !== passcode) {
      return res.status(401).json({ error: "Invalid passcode" });
    }

    // --- TIME-BASED RESTRICTION ---
    const now = new Date();
    
    // Get local date string YYYY-MM-DD
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const todayStr = `${year}-${month}-${day}`;

    // Parse meeting date and time
    // date: YYYY-MM-DD, time: HH:MM AM/PM or HH:MM
    let startTime, endTime;
    const durationMin = parseInt(meeting.duration || '0', 10);

    if (meeting.startTimestamp) {
      // Robust Timezone Independent validation
      startTime = new Date(meeting.startTimestamp);
      endTime = new Date(meeting.startTimestamp + durationMin * 60 * 1000);
    } else {
      // Legacy Fallback (Relies on Server Timezone)
      let hours = 0;
      let minutes = 0;
      
      const normalizedTime = meeting.time.replace(/\s+/g, ' ').trim().toUpperCase();

      if (normalizedTime.includes(':')) {
        const parts = normalizedTime.split(':');
        hours = parseInt(parts[0], 10);
        
        const minutesPart = parts[1];
        if (minutesPart.includes(' ')) {
          const subParts = minutesPart.split(' ');
          minutes = parseInt(subParts[0], 10);
          const modifier = subParts[1];
          if (modifier === 'PM' && hours !== 12) hours += 12;
          if (modifier === 'AM' && hours === 12) hours = 0;
        } else {
          minutes = parseInt(minutesPart, 10);
        }
      }

      startTime = new Date(`${meeting.date}T${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:00`);
      endTime = new Date(startTime.getTime() + durationMin * 60 * 1000);
    }

    console.log(`🕒 Validation Check:`);
    console.log(`   Real Now: ${now.toString()}`);
    console.log(`   Today String: ${todayStr}`);
    console.log(`   Meeting Date: ${meeting.date}`);
    console.log(`   Meeting Window: ${startTime.toLocaleTimeString()} to ${endTime.toLocaleTimeString()}`);

    // Check Date (Only if not using absolute timestamp)
    if (!meeting.startTimestamp && meeting.date !== todayStr) {
      return res.status(403).json({ 
        error: `Meeting is scheduled for ${meeting.date}. You can only join on the scheduled day (Today is ${todayStr}).` 
      });
    }

    // Check Time
    if (now < startTime) {
      return res.status(403).json({ 
        error: `Meeting has not started yet. It starts at ${meeting.time}.` 
      });
    }

    if (now > endTime) {
      return res.status(403).json({ 
        error: `Meeting has already ended. It was scheduled for ${meeting.time} with ${meeting.duration} min duration.` 
      });
    }
    
    res.json({ message: "Access granted", meeting });
  } catch (error) {
    console.error('❌ Validation Error:', error);
    res.status(400).json({ error: error.message });
  }
};
