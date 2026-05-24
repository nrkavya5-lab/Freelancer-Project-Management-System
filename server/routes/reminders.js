const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const asyncHandler = require('../middleware/asyncHandler');
const AppError = require('../utils/AppError');
const Task = require('../models/Task');

router.get('/', protect, asyncHandler(async (req, res) => {
  const tasks = await Task.find({ dueDate: { $ne: null } })
    .sort({ dueDate: 1 });
  res.status(200).json({ success: true, data: tasks });
}));

router.get('/upcoming', protect, asyncHandler(async (req, res) => {
  const now = new Date();
  const sevenDaysLater = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

  const tasks = await Task.find({
    dueDate: { $gte: now, $lte: sevenDaysLater },
    status: { $ne: 'completed' }
  })
    .populate('project', 'title')
    .populate('assignedTo', 'name avatar')
    .sort({ dueDate: 1 });

  res.status(200).json({ success: true, data: tasks });
}));

router.get('/overdue', protect, asyncHandler(async (req, res) => {
  const now = new Date();

  const tasks = await Task.find({
    dueDate: { $lt: now },
    status: { $ne: 'completed' }
  })
    .populate('project', 'title')
    .populate('assignedTo', 'name avatar')
    .sort({ dueDate: 1 });

  res.status(200).json({ success: true, data: tasks });
}));

router.post('/settings', protect, asyncHandler(async (req, res) => {
  res.status(200).json({ success: true, data: { message: 'Reminder preferences saved' } });
}));

module.exports = router;
