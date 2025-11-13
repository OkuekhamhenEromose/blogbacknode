exports.getAllCategories = async (req, res) => {
  try {
    const categories = await BlogCategory.findAll({
      include: [
        {
          model: BlogPost,
          as: 'posts',
          attributes: ['id']
        }
      ]
    });

    const formattedCategories = categories.map(cat => ({
      id: cat.id,
      name: cat.name,
      slug: cat.slug,
      totalPosts: cat.posts.length
    }));

    res.json(formattedCategories);
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getCategoryById = async (req, res) => {
  try {
    const category = await BlogCategory.findByPk(req.params.id, {
      include: [
        {
          model: BlogPost,
          as: 'posts',
          include: [
            { model: User, as: 'author', attributes: ['id', 'username'] },
            { model: Like, as: 'likes', attributes: ['id'] },
            { model: Comment, as: 'comments', attributes: ['id'] }
          ]
        }
      ]
    });

    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }

    res.json(category);
  } catch (error) {
    console.error('Get category error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.createCategory = async (req, res) => {
  try {
    const { name, slug } = req.body;
    const category = await BlogCategory.create({ name, slug });
    res.status(201).json(category);
  } catch (error) {
    console.error('Create category error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.updateCategory = async (req, res) => {
  try {
    const category = await BlogCategory.findByPk(req.params.id);
    
    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }

    const { name, slug } = req.body;
    await category.update({ name, slug });
    
    res.json(category);
  } catch (error) {
    console.error('Update category error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.deleteCategory = async (req, res) => {
  try {
    const category = await BlogCategory.findByPk(req.params.id);
    
    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }

    await category.destroy();
    res.status(204).send();
  } catch (error) {
    console.error('Delete category error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};