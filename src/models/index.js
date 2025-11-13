const User = require('./User');
const UserProfile = require('./UserProfile');
const BlogCategory = require('./BlogCategory');
const BlogPost = require('./BlogPost');
const Comment = require('./Comment');
const Like = require('./Like');

// User - UserProfile (One-to-One)
User.hasOne(UserProfile, { foreignKey: 'userId', as: 'profile' });
UserProfile.belongsTo(User, { foreignKey: 'userId' });

// User - BlogPost (One-to-Many)
User.hasMany(BlogPost, { foreignKey: 'authorId', as: 'posts' });
BlogPost.belongsTo(User, { foreignKey: 'authorId', as: 'author' });

// BlogCategory - BlogPost (One-to-Many)
BlogCategory.hasMany(BlogPost, { foreignKey: 'categoryId', as: 'posts' });
BlogPost.belongsTo(BlogCategory, { foreignKey: 'categoryId', as: 'category' });

// BlogPost - Comment (One-to-Many)
BlogPost.hasMany(Comment, { foreignKey: 'postId', as: 'comments' });
Comment.belongsTo(BlogPost, { foreignKey: 'postId', as: 'post' });

// User - Comment (One-to-Many)
User.hasMany(Comment, { foreignKey: 'userId', as: 'comments' });
Comment.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// BlogPost - Like (One-to-Many)
BlogPost.hasMany(Like, { foreignKey: 'postId', as: 'likes' });
Like.belongsTo(BlogPost, { foreignKey: 'postId', as: 'post' });

// User - Like (One-to-Many)
User.hasMany(Like, { foreignKey: 'userId', as: 'likes' });
Like.belongsTo(User, { foreignKey: 'userId', as: 'user' });

module.exports = {
  User,
  UserProfile,
  BlogCategory,
  BlogPost,
  Comment,
  Like
};