const { BlogPost, User, BlogCategory, Comment, Like } = require('../models');
const { Op } = require('sequelize');

exports.getAllPosts = async (req, res) => {
  try {
    const { search, ordering = '-createdAt', page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;

    const where = {};
    if (search) {
      where[Op.or] = [
        { title: { [Op.iLike]: `%${search}%` } },
        { content: { [Op.iLike]: `%${search}%` } }
      ];
    }

    const order = ordering.startsWith('-') 
      ? [[ordering.slice(1), 'DESC']]
      : [[ordering, 'ASC']];

    const { count, rows: posts } = await BlogPost.findAndCountAll({
      where,
      include: [
        { model: User, as: 'author', attributes: ['id', 'username', 'email'] },
        { model: BlogCategory, as: 'category' },
        { model: Like, as: 'likes', attributes: ['id'] },
        { model: Comment, as: 'comments', attributes: ['id'], where: { active: true }, required: false }
      ],
      order,
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    const formattedPosts = posts.map(post => ({
      id: post.id,
      title: post.title,
      slug: post.slug,
      content: post.content,
      image: post.image ? `https://${process.env.AWS_STORAGE_BUCKET_NAME}.s3.${process.env.AWS_S3_REGION_NAME}.amazonaws.com/media/${post.image}` : null,
      published: post.published,
      createdAt: post.createdAt,
      updatedAt: post.updatedAt,
      author: post.author,
      category: post.category,
      likesCount: post.likes.length,
      commentsCount: post.comments.length
    }));

    res.json({
      count,
      results: formattedPosts,
      page: parseInt(page),
      totalPages: Math.ceil(count / limit)
    });
  } catch (error) {
    console.error('Get posts error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getPostById = async (req, res) => {
  try {
    const post = await BlogPost.findByPk(req.params.id, {
      include: [
        { model: User, as: 'author', attributes: ['id', 'username', 'email'] },
        { model: BlogCategory, as: 'category' },
        { model: Like, as: 'likes', attributes: ['id'] },
        {
          model: Comment,
          as: 'comments',
          where: { active: true },
          required: false,
          include: [{ model: User, as: 'user', attributes: ['id', 'username'] }]
        }
      ]
    });

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    res.json({
      id: post.id,
      title: post.title,
      slug: post.slug,
      content: post.content,
      image: post.image ? `https://${process.env.AWS_STORAGE_BUCKET_NAME}.s3.${process.env.AWS_S3_REGION_NAME}.amazonaws.com/media/${post.image}` : null,
      published: post.published,
      createdAt: post.createdAt,
      updatedAt: post.updatedAt,
      author: post.author,
      category: post.category,
      likesCount: post.likes.length,
      comments: post.comments
    });
  } catch (error) {
    console.error('Get post error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.createPost = async (req, res) => {
  try {
    const { title, content, categoryId, published = true } = req.body;

    if (!req.file && !req.body.image) {
      return res.status(400).json({ message: 'Content and category are required' });
    }

    const category = await BlogCategory.findByPk(categoryId);
    if (!category) {
      return res.status(400).json({ message: 'Invalid category' });
    }

    const post = await BlogPost.create({
      title,
      content,
      categoryId,
      authorId: req.user.id,
      image: req.file ? req.file.key : null,
      published
    });

    await post.reload({
      include: [
        { model: User, as: 'author', attributes: ['id', 'username'] },
        { model: BlogCategory, as: 'category' }
      ]
    });

    res.status(201).json(post);
  } catch (error) {
    console.error('Create post error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.updatePost = async (req, res) => {
  try {
    const post = await BlogPost.findByPk(req.params.id);

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    const isAdmin = req.user.profile && req.user.profile.isBlogAdmin;
    if (post.authorId !== req.user.id && !isAdmin) {
      return res.status(403).json({ message: 'Not authorized to update this post' });
    }

    const { title, content, categoryId, published } = req.body;

    await post.update({
      title: title || post.title,
      content: content || post.content,
      categoryId: categoryId || post.categoryId,
      published: published !== undefined ? published : post.published,
      image: req.file ? req.file.key : post.image
    });

    await post.reload({
      include: [
        { model: User, as: 'author' },
        { model: BlogCategory, as: 'category' }
      ]
    });

    res.json(post);
  } catch (error) {
    console.error('Update post error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.deletePost = async (req, res) => {
  try {
    const post = await BlogPost.findByPk(req.params.id);

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    const isAdmin = req.user.profile && req.user.profile.isBlogAdmin;
    if (post.authorId !== req.user.id && !isAdmin) {
      return res.status(403).json({ message: 'Not authorized to delete this post' });
    }

    await post.destroy();
    res.status(204).send();
  } catch (error) {
    console.error('Delete post error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};