const express = require('express');
const { Comment, User, BlogPost } = require('../models');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Get comments for a post
router.get('/posts/:postId/comments', async (req, res) => {
  try {
    const comments = await Comment.findAll({
      where: { postId: req.params.postId, active: true },
      include: [{ model: User, as: 'user', attributes: ['id', 'username'] }],
      order: [['createdAt', 'ASC']]
    });
    res.json(comments);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Create comment
router.post('/posts/:postId/comments', authenticateToken, async (req, res) => {
  try {
    const { body } = req.body;
    
    const post = await BlogPost.findByPk(req.params.postId);
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    const comment = await Comment.create({
      postId: req.params.postId,
      userId: req.user.id,
      body
    });

    await comment.reload({
      include: [{ model: User, as: 'user', attributes: ['id', 'username'] }]
    });

    res.status(201).json(comment);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Update comment
router.put('/comments/:id', authenticateToken, async (req, res) => {
  try {
    const comment = await Comment.findByPk(req.params.id);
    
    if (!comment) {
      return res.status(404).json({ message: 'Comment not found' });
    }

    const isAdmin = req.user.profile && req.user.profile.isBlogAdmin;
    if (comment.userId !== req.user.id && !isAdmin) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    await comment.update({ body: req.body.body });
    await comment.reload({
      include: [{ model: User, as: 'user', attributes: ['id', 'username'] }]
    });

    res.json(comment);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Delete comment
router.delete('/comments/:id', authenticateToken, async (req, res) => {
  try {
    const comment = await Comment.findByPk(req.params.id);
    
    if (!comment) {
      return res.status(404).json({ message: 'Comment not found' });
    }

    const isAdmin = req.user.profile && req.user.profile.isBlogAdmin;
    if (comment.userId !== req.user.id && !isAdmin) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    await comment.destroy();
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
