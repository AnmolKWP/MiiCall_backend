const express = require('express');
const multer = require('multer');
const controller = require('../controllers/post.controller');
const { authenticateToken } = require('../middlewares/auth');

const router = express.Router();

// Using in-memory storage so we can buffer direct to S3/MinIO
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  }
});

router.route('/')
  .post(authenticateToken, upload.single('image'), controller.createPost);

router.route('/:postId/like')
  .post(authenticateToken, controller.toggleLike);

router.route('/:postId/comment')
  .post(authenticateToken, controller.addComment);

router.route('/:postId/reshare')
  .post(authenticateToken, controller.resharePost);

router.route('/image/:key')
  .get(controller.proxyImage);

module.exports = router;
