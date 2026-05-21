const express = require('express');
const authRoutes = require('./auth.route');
const userRoutes = require('./user.route');
const chatRoutes = require('./chat.route');
const meetingRoutes = require('./meeting.route');
const noteRoutes = require('./note.route');
const postRoutes = require('./post.route');

const router = express.Router();

/**
 * GET v1/status
 */
router.get('/status', (req, res) => res.send('OK'));

router.use('/auth', authRoutes);
router.use('/profile', userRoutes); // getProfile is at /profile/me
router.use('/users', userRoutes);   // getTimeline is at /users/timeline
router.use('/chat', chatRoutes);
router.use('/meeting', meetingRoutes);
router.use('/notes', noteRoutes);
router.use('/posts', postRoutes);

module.exports = router;
