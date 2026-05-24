const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const asyncHandler = require('../middleware/asyncHandler');
const AppError = require('../utils/AppError');
const Project = require('../models/Project');
const Task = require('../models/Task');
const Client = require('../models/Client');
const upload = require('../config/multer');

router.get('/', protect, asyncHandler(async (req, res) => {
  const { status, priority, client, search, page = 1, limit = 10 } = req.query;
  const query = {};

  if (status) query.status = status;
  if (priority) query.priority = priority;
  if (client) query.client = client;
  if (search) query.title = { $regex: search, $options: 'i' };

  const skip = (parseInt(page) - 1) * parseInt(limit);
  const total = await Project.countDocuments(query);
  const projects = await Project.find(query)
    .populate('client', 'name company')
    .skip(skip)
    .limit(parseInt(limit))
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    data: projects,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total,
      pages: Math.ceil(total / parseInt(limit))
    }
  });
}));

router.get('/:id', protect, asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id)
    .populate('client', 'name company')
    .populate('createdBy', 'name');

  if (!project) {
    return next(new AppError('Project not found', 404));
  }

  const taskCount = await Task.countDocuments({ project: req.params.id });

  res.status(200).json({ success: true, data: { ...project.toObject(), taskCount } });
}));

router.post('/', protect, asyncHandler(async (req, res) => {
  const client = await Client.findById(req.body.client);
  if (!client) {
    return next(new AppError('Client not found', 404));
  }
  req.body.createdBy = req.user.id;
  const project = await Project.create(req.body);
  res.status(201).json({ success: true, data: project });
}));

router.put('/:id', protect, asyncHandler(async (req, res) => {
  let project = await Project.findById(req.params.id);
  if (!project) {
    return next(new AppError('Project not found', 404));
  }
  project = await Project.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true
  });
  res.status(200).json({ success: true, data: project });
}));

router.delete('/:id', protect, authorize('admin'), asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id);
  if (!project) {
    return next(new AppError('Project not found', 404));
  }

  const taskCount = await Task.countDocuments({ project: req.params.id });
  if (taskCount > 0) {
    return next(new AppError(`Cannot delete project with ${taskCount} existing task(s). Remove or reassign tasks first.`, 400));
  }

  await Project.findByIdAndDelete(req.params.id);
  res.status(200).json({ success: true, data: {} });
}));

router.post('/:id/notes', protect, asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id);
  if (!project) {
    return next(new AppError('Project not found', 404));
  }

  project.notes.push({ text: req.body.text, createdAt: new Date() });
  await project.save();

  res.status(200).json({ success: true, data: project });
}));

router.post('/:id/upload', protect, upload.single('file'), asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id);
  if (!project) {
    return next(new AppError('Project not found', 404));
  }

  project.attachments.push({
    filename: req.file.filename,
    originalName: req.file.originalname,
    url: `/uploads/${req.file.filename}`
  });
  await project.save();

  res.status(200).json({ success: true, data: project });
}));

module.exports = router;
