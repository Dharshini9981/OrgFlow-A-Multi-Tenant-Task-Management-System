const requireAdmin = (req, res, next) => {
  // auth middleware always runs first, so req.user is already set by this point
  if (req.user.role !== 'admin')
    return res.status(403).json({ error: 'Admins only.' });

  next();
};

module.exports = { requireAdmin };