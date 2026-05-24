const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const asyncHandler = require('../middleware/asyncHandler');
const AppError = require('../utils/AppError');
const Activity = require('../models/Activity');

router.get('/', protect, asyncHandler(async (req, res) => {
  const { resource, userId, page = 1, limit = 20 } = req.query;
  const query = {};

  if (resource) query.resource = resource;
  if (userId) query.user = userId;

  const skip = (parseInt(page) - 1) * parseInt(limit);
  const total = await Activity.countDocuments(query);
  const activities = await Activity.find(query)
    .populate('user', 'name avatar')
    .skip(skip)
    .limit(parseInt(limit))
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    data: activities,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total,
      pages: Math.ceil(total / parseInt(limit))
    }
  });
}));

module.exports = router;
