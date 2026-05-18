const Note = require('../models/note.model');

// Create a new note
exports.createNote = async (req, res) => {
  try {
    const { title, description } = req.body;
    
    // We get userId from the authenticated user.
    // Ensure the middleware sets req.user
    if (!req.user || !req.user.id) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const note = new Note({
      userId: req.user.id,
      title,
      description,
      // Date and time can be set later, or we default to current date string
      date: new Date().toISOString().split('T')[0], // e.g., '2026-05-18'
      time: '' 
    });

    await note.save();
    return res.status(201).json({ message: 'Note created successfully', note });
  } catch (error) {
    console.error('Error creating note:', error);
    return res.status(500).json({ message: 'Server error while creating note' });
  }
};

// Get all notes for a user
exports.getNotes = async (req, res) => {
  try {
    if (!req.user || !req.user.id) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const notes = await Note.find({ userId: req.user.id }).sort({ createdAt: -1 });
    return res.status(200).json({ notes });
  } catch (error) {
    console.error('Error fetching notes:', error);
    return res.status(500).json({ message: 'Server error while fetching notes' });
  }
};

// Toggle the star (wishlist) status
exports.toggleStar = async (req, res) => {
  try {
    const { id } = req.params;
    const note = await Note.findById(id);

    if (!note) {
      return res.status(404).json({ message: 'Note not found' });
    }

    // Verify ownership
    if (note.userId.toString() !== req.user.id.toString()) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    note.isStarred = !note.isStarred;
    await note.save();

    return res.status(200).json({ message: 'Note updated', note });
  } catch (error) {
    console.error('Error toggling star:', error);
    return res.status(500).json({ message: 'Server error while toggling star' });
  }
};

// Update Date and Time
exports.updateDateTime = async (req, res) => {
  try {
    const { id } = req.params;
    const { date, time } = req.body;
    
    const note = await Note.findById(id);

    if (!note) {
      return res.status(404).json({ message: 'Note not found' });
    }

    if (note.userId.toString() !== req.user.id.toString()) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    if (date !== undefined) note.date = date;
    if (time !== undefined) note.time = time;

    await note.save();

    return res.status(200).json({ message: 'Note schedule updated', note });
  } catch (error) {
    console.error('Error updating date/time:', error);
    return res.status(500).json({ message: 'Server error while updating date/time' });
  }
};
