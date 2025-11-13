const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const slugify = require('../utils/slugify');

const BlogPost = sequelize.define('BlogPost', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  title: {
    type: DataTypes.STRING(255),
    allowNull: false
  },
  slug: {
    type: DataTypes.STRING(255),
    allowNull: false,
    unique: true
  },
  authorId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'author_id'
  },
  categoryId: {
    type: DataTypes.INTEGER,
    field: 'category_id'
  },
  content: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  image: {
    type: DataTypes.STRING(255)
  },
  published: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  }
}, {
  tableName: 'blog_posts',
  timestamps: true,
  hooks: {
    beforeCreate: async (post) => {
      if (!post.slug) {
        post.slug = await slugify(post.title, BlogPost);
      }
    }
  }
});

module.exports = BlogPost;