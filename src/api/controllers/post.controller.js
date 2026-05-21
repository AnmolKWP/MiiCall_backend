const { GetObjectCommand } = require('@aws-sdk/client-s3');
const Post = require('../models/post.model');
const User = require('../models/user.model');
const { minio } = require('../../config/vars');
const { uploadFile, s3Client } = require('../../utils/minio');

// Create new timeline post
exports.createPost = async (req, res, next) => {
  try {
    const { content } = req.body;
    const authorId = req.user.id;

    let imageUrl = null;
    if (req.file) {
      imageUrl = await uploadFile(req.file, req);
    }

    const newPost = new Post({
      author: authorId,
      content: content || '',
      image: imageUrl,
      likes: [],
      comments: []
    });

    await newPost.save();

    const populatedPost = await Post.findById(newPost._id)
      .populate('author', 'name email avatar')
      .exec();

    res.status(201).json(populatedPost);
  } catch (error) {
    console.error('Create Post Error:', error);
    res.status(400).json({ error: error.message });
  }
};

// Toggle like state on a post
exports.toggleLike = async (req, res, next) => {
  try {
    const { postId } = req.params;
    const userId = req.user.id;

    const post = await Post.findById(postId);
    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }

    const likeIndex = post.likes.indexOf(userId);
    if (likeIndex > -1) {
      // User already liked it, unlike it
      post.likes.splice(likeIndex, 1);
    } else {
      // Like it
      post.likes.push(userId);
    }

    await post.save();

    const updatedPost = await Post.findById(postId)
      .populate('author', 'name email avatar')
      .exec();

    res.json(updatedPost);
  } catch (error) {
    next(error);
  }
};

// Add comment to a post
exports.addComment = async (req, res, next) => {
  try {
    const { postId } = req.params;
    const { text } = req.body;
    const userId = req.user.id;

    if (!text || text.trim() === '') {
      return res.status(400).json({ error: 'Comment text is required' });
    }

    const post = await Post.findById(postId);
    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const newComment = {
      user: userId,
      userName: user.name || 'Anonymous User',
      userAvatar: user.avatar || null,
      text: text.trim(),
      createdAt: new Date()
    };

    post.comments.push(newComment);
    await post.save();

    const updatedPost = await Post.findById(postId)
      .populate('author', 'name email avatar')
      .exec();

    res.json(updatedPost);
  } catch (error) {
    next(error);
  }
};

// Reshare (repost) a post to timeline
exports.resharePost = async (req, res, next) => {
  try {
    const { postId } = req.params;
    const userId = req.user.id;

    const originalPost = await Post.findById(postId).populate('author', 'name');
    if (!originalPost) {
      return res.status(404).json({ error: 'Original post not found' });
    }

    // Create a new post attributing the original author
    const resharedPost = new Post({
      author: userId,
      content: originalPost.content,
      image: originalPost.image,
      likes: [],
      comments: [],
      resharedFrom: originalPost.author.name
    });

    await resharedPost.save();

    const populatedPost = await Post.findById(resharedPost._id)
      .populate('author', 'name email avatar')
      .exec();

    res.status(201).json(populatedPost);
  } catch (error) {
    next(error);
  }
};

// Proxy image downloads from Private S3 bucket to authorized mobile users
exports.proxyImage = async (req, res, next) => {
  try {
    const { key } = req.params;
    const command = new GetObjectCommand({
      Bucket: minio.bucket,
      Key: `posts/${key}`,
    });

    const response = await s3Client.send(command);

    // Set dynamic headers based on S3 object response
    res.setHeader('Content-Type', response.ContentType || 'image/jpeg');
    if (response.ContentLength) {
      res.setHeader('Content-Length', response.ContentLength);
    }

    // Stream the S3 response stream directly back to the client
    response.Body.pipe(res);
  } catch (error) {
    console.error('Proxy Image Stream Error:', error);
    res.status(404).send('Image not found');
  }
};
