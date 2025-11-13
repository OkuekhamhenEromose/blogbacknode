const express = require('express');
const postController = require('../controllers/postController');
const { authenticateToken, optionalAuth } = require('../middleware/auth');
const { isBlogAdmin } = require('../middleware/permissions');
const { uploadToS3 } = require('../utils/s3Upload');

const router = express.Router();

router.get('/', optionalAuth, postController.getAllPosts);
router.get('/:id', optionalAuth, postController.getPostById);
router.post('/', authenticateToken, isBlogAdmin, uploadToS3.single('image'), postController.createPost);
router.put('/:id', authenticateToken, uploadToS3.single('image'), postController.updatePost);
router.patch('/:id', authenticateToken, uploadToS3.single('image'), postController.updatePost);
router.delete('/:id', authenticateToken, postController.deletePost);

module.exports = router;