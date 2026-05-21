const User = require('../models/user.model');

exports.getProfile = async (req, res, next) => {
  try {
    const userId = req.user ? req.user.id : null;
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const user = await User.findById(userId).select('-password');
    res.json(user);
  } catch (error) {
    next(error);
  }
};

exports.updateProfile = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const updates = req.body;
    
    const user = await User.findByIdAndUpdate(userId, updates, { new: true, runValidators: true }).select('-password');
    res.json(user);
  } catch (error) {
    console.error('Update Profile Error:', error);
    res.status(400).json({ error: error.message });
  }
};

// Experience Handlers
exports.addExperience = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    user.experience.unshift(req.body);
    await user.save();
    res.json(user.experience);
  } catch (error) {
    next(error);
  }
};

exports.updateExperience = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    const expIndex = user.experience.findIndex(exp => exp._id.toString() === req.params.exp_id);
    if (expIndex > -1) {
      user.experience[expIndex] = { ...user.experience[expIndex]._doc, ...req.body };
      await user.save();
    }
    res.json(user.experience);
  } catch (error) {
    next(error);
  }
};

exports.deleteExperience = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    user.experience = user.experience.filter(exp => exp._id.toString() !== req.params.exp_id);
    await user.save();
    res.json(user.experience);
  } catch (error) {
    next(error);
  }
};

// Education Handlers
exports.addEducation = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    user.education.unshift(req.body);
    await user.save();
    res.json(user.education);
  } catch (error) {
    next(error);
  }
};

exports.updateEducation = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    const eduIndex = user.education.findIndex(edu => edu._id.toString() === req.params.edu_id);
    if (eduIndex > -1) {
      user.education[eduIndex] = { ...user.education[eduIndex]._doc, ...req.body };
      await user.save();
    }
    res.json(user.education);
  } catch (error) {
    next(error);
  }
};

exports.deleteEducation = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    user.education = user.education.filter(edu => edu._id.toString() !== req.params.edu_id);
    await user.save();
    res.json(user.education);
  } catch (error) {
    next(error);
  }
};

exports.getTimeline = async (req, res, next) => {
  try {
    const Post = require('../models/post.model');
    const posts = await Post.find()
      .populate('author', 'name email avatar')
      .sort({ createdAt: -1 })
      .exec();
    res.json(posts);
  } catch (error) {
    next(error);
  }
};
