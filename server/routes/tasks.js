const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const asyncHandler = require('../middleware/asyncHandler');
const AppError = require('../utils/AppError');
const Task = require('../models/Task');
const Activity = require('../models/Activity');

router.get('/', protect, asyncHandler(async (req, res) => {
  const { project, assignedTo, status, priority, page = 1, limit = 50 } = req.query;
  const query = {};

  if (project) query.project = project;
  if (assignedTo) query.assignedTo = assignedTo;
  if (status) query.status = status;
  if (priority) query.priority = priority;

  const skip = (parseInt(page) - 1) * parseInt(limit);
  const total = await Task.countDocuments(query);
  const tasks = await Task.find(query)
    .populate('project', 'title')
    .populate('assignedTo', 'name avatar')
    .sort({ order: 1, createdAt: -1 })
    .skip(skip)
    .limit(parseInt(limit));

  res.status(200).json({
    success: true,
    data: tasks,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total,
      pages: Math.ceil(total / parseInt(limit))
    }
  });
}));

router.post('/reorder', protect, asyncHandler(async (req, res) => {
  const { tasks } = req.body;
  if (!tasks || !Array.isArray(tasks)) {
    return next(new AppError('tasks array is required', 400));
  }

  await Promise.all(
    tasks.map(t =>
      Task.findByIdAndUpdate(t._id, { status: t.status, order: t.order }, { new: true })
    )
  );

  const updatedTasks = await Task.find({
    _id: { $in: tasks.map(t => t._id) }
  }).sort({ order: 1 });

  res.status(200).json({ success: true, data: updatedTasks });
}));

router.get('/:id', protect, asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id)
    .populate('project', 'title')
    .populate('assignedTo', 'name avatar');

  if (!task) {
    return next(new AppError('Task not found', 404));
  }

  res.status(200).json({ success: true, data: task });
}));

router.post('/', protect, asyncHandler(async (req, res) => {
  const count = await Task.countDocuments({ project: req.body.project });
  req.body.order = count + 1;
  req.body.createdBy = req.user.id;
  const task = await Task.create(req.body);
  res.status(201).json({ success: true, data: task });
}));

router.put('/:id', protect, asyncHandler(async (req, res) => {
  let task = await Task.findById(req.params.id);
  if (!task) {
    return next(new AppError('Task not found', 404));
  }

  const oldStatus = task.status;
  const oldAssignee = task.assignedTo ? task.assignedTo.toString() : null;

  task = await Task.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true
  });

  if (req.body.status && req.body.status !== oldStatus) {
    await Activity.create({
      user: req.user.id,
      action: 'update',
      resource: 'Task',
      resourceId: task._id,
      details: { field: 'status', from: oldStatus, to: task.status }
    });
  }

  if (req.body.assignedTo && req.body.assignedTo !== oldAssignee) {
    await Activity.create({
      user: req.user.id,
      action: 'update',
      resource: 'Task',
      resourceId: task._id,
      details: { field: 'assignedTo', from: oldAssignee, to: req.body.assignedTo }
    });
  }

  res.status(200).json({ success: true, data: task });
}));

router.delete('/:id', protect, authorize('admin'), asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id);
  if (!task) {
    return next(new AppError('Task not found', 404));
  }
  await Task.findByIdAndDelete(req.params.id);
  res.status(200).json({ success: true, data: {} });
}));

router.post('/:id/checklist', protect, asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id);
  if (!task) {
    return next(new AppError('Task not found', 404));
  }

  task.checklist.push({ text: req.body.text });
  await task.save();

  res.status(200).json({ success: true, data: task });
}));

router.put('/:id/checklist/:itemId', protect, asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id);
  if (!task) {
    return next(new AppError('Task not found', 404));
  }

  const item = task.checklist.id(req.params.itemId);
  if (!item) {
    return next(new AppError('Checklist item not found', 404));
  }

  item.completed = !item.completed;
  await task.save();

  res.status(200).json({ success: true, data: task });
}));

module.exports = router;
