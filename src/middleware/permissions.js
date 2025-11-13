const isBlogAdmin = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ message: 'Authentication required' });
  }

  if (!req.user.profile || !req.user.profile.isBlogAdmin) {
    return res.status(403).json({ message: 'Admin access required' });
  }

  next();
};

const isAuthorOrAdmin = (resourceUserId) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    const isAdmin = req.user.profile && req.user.profile.isBlogAdmin;
    const isAuthor = req.user.id === resourceUserId;

    if (!isAdmin && !isAuthor) {
      return res.status(403).json({ 
        message: 'You do not have permission to perform this action' 
      });
    }

    next();
  };
};

module.exports = { isBlogAdmin, isAuthorOrAdmin };