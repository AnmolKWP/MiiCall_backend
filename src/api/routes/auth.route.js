const express = require('express');
const controller = require('../controllers/auth.controller');

const { authenticateToken } = require('../middlewares/auth');

const router = express.Router();

router.route('/register').post(controller.register);
router.route('/login').post(controller.login);
router.route('/logout').post(authenticateToken, controller.logout);
router.route('/change-password').post(authenticateToken, controller.changePassword);

module.exports = router;
