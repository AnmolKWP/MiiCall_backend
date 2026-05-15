const express = require('express');
const controller = require('../controllers/user.controller');
const { authenticateToken } = require('../middlewares/auth');

const router = express.Router();

router.route('/me')
    .get(authenticateToken, controller.getProfile)
    .put(authenticateToken, controller.updateProfile);

router.route('/timeline').get(authenticateToken, controller.getTimeline);

// Experience
router.route('/experience').post(authenticateToken, controller.addExperience);
router.route('/experience/:exp_id')
    .put(authenticateToken, controller.updateExperience)
    .delete(authenticateToken, controller.deleteExperience);

// Education
router.route('/education').post(authenticateToken, controller.addEducation);
router.route('/education/:edu_id')
    .put(authenticateToken, controller.updateEducation)
    .delete(authenticateToken, controller.deleteEducation);

module.exports = router;
