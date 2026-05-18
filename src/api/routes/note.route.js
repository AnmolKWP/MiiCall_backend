const express = require('express');
const controller = require('../controllers/note.controller');
const { authenticateToken } = require('../middlewares/auth');

const router = express.Router();

router.route('/')
    .post(authenticateToken, controller.createNote)
    .get(authenticateToken, controller.getNotes);

router.route('/:id/star')
    .put(authenticateToken, controller.toggleStar);

router.route('/:id/datetime')
    .put(authenticateToken, controller.updateDateTime);

module.exports = router;
