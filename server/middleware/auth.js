const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const asyncHandler = require('./asyncHandler');

exports.protect = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization;

  // Dev bypass: if token is "dev-bypass-token", use default user
  if (header === 'Bearer dev-bypass-token') {
    req.user = await User.findOne({ email: 'alex@example.com' });
    if (!req.user) {
      return next(new AppError('Demo user not found. Run seed first.', 500));
    }
    return next();
  }

  if (!header || !header.startsWith('Bearer ')) {
    return next(new AppError('Not authorized, no token', 401));
  }

  const token = header.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id);
    if (!req.user) {
      return next(new AppError('Not authorized, token failed', 401));
    }
    next();
  } catch {
    return next(new AppError('Not authorized, token failed', 401));
  }
});

exports.authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(new AppError('User role not authorized', 403));
    }
    next();
  };
};
