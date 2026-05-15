const express = require('express');
const controller = require('../controllers/meeting.controller');

const router = express.Router();

router.route('/')
  .get(controller.list)
  .post(controller.create);

router.get('/upcoming', controller.upcoming);

router.post('/validate', controller.validate);

module.exports = router;
