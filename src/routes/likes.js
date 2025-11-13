const express = require('express');
const { Like, BlogPost } = require('../models');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

router.post('/posts/:postId/like-toggle', authenticateToken, async (req, res) => {
  try {
    const post = await BlogPost.findByPk(req.params.postId);
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    const existingLike = await Like.findOne({
      where: {
        postId: req.params.postId,
        userId: req.user.id
      }
    });

    if (existingLike) {
      await existingLike.destroy();
      return res.json({ message: 'unliked' });
    }

    await Like.create({
      postId: req.params.postId,
      userId: req.user.id
    });

    res.status(201).json({ message: 'liked' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;