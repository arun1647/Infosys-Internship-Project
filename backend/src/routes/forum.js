const express = require('express');
const { protect } = require('../middleware/auth');
const Post = require('../models/Post');

const router = express.Router();

// @desc    Get all active posts
// @route   GET /api/forum
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const posts = await Post.find().sort({ createdAt: -1 }).populate('user', 'name');
    res.status(200).json({ success: true, count: posts.length, data: posts });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// @desc    Create a new post
// @route   POST /api/forum
// @access  Private
router.post('/', protect, async (req, res) => {
  try {
    const newPost = await Post.create({
      content: req.body.content,
      user: req.user.id
    });
    res.status(201).json({ success: true, data: newPost });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// @desc    Like a post
// @route   PUT /api/forum/:id/like
// @access  Private
router.put('/:id/like', protect, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ success: false, error: 'Post not found' });
    }

    // Checking if the user has already liked it
    if (post.likes.includes(req.user.id)) {
      post.likes = post.likes.filter(id => id.toString() !== req.user.id.toString());
    } else {
      post.likes.push(req.user.id);
    }
    
    await post.save();
    res.status(200).json({ success: true, data: post.likes });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// @desc    Comment on a post
// @route   POST /api/forum/:id/comment
// @access  Private
router.post('/:id/comment', protect, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ success: false, error: 'Post not found' });
    }

    const newComment = {
      text: req.body.text,
      user: req.user.id
    };

    post.comments.unshift(newComment);
    await post.save();

    res.status(201).json({ success: true, data: post.comments });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

module.exports = router;
