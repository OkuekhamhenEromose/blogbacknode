const express = require('express');
const categoryController = require('../controllers/categoryController');
const { authenticateToken } = require('../middleware/auth');
const { isBlogAdmin } = require('../middleware/permissions');

const router = express.Router();

router.get('/', categoryController.getAllCategories);
router.get('/:id', categoryController.getCategoryById);
router.post('/', authenticateToken, isBlogAdmin, categoryController.createCategory);
router.put('/:id', authenticateToken, isBlogAdmin, categoryController.updateCategory);
router.delete('/:id', authenticateToken, isBlogAdmin, categoryController.deleteCategory);

module.exports = router;