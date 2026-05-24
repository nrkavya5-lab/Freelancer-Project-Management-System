const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const asyncHandler = require('../middleware/asyncHandler');
const AppError = require('../utils/AppError');
const File = require('../models/File');
const upload = require('../config/multer');
const path = require('path');
const fs = require('fs');

router.post('/upload', protect, upload.single('file'), asyncHandler(async (req, res) => {
  if (!req.file) {
    return next(new AppError('Please upload a file', 400));
  }

  const file = await File.create({
    originalName: req.file.originalname,
    fileName: req.file.filename,
    mimeType: req.file.mimetype,
    size: req.file.size,
    category: req.body.category || 'other',
    project: req.body.project || null,
    uploadedBy: req.user.id
  });

  res.status(201).json({ success: true, data: file });
}));

router.get('/', protect, asyncHandler(async (req, res) => {
  const { project, category, page = 1, limit = 20 } = req.query;
  const query = {};

  if (project) query.project = project;
  if (category) query.category = category;

  const skip = (parseInt(page) - 1) * parseInt(limit);
  const total = await File.countDocuments(query);
  const files = await File.find(query)
    .populate('uploadedBy', 'name')
    .populate('project', 'title')
    .skip(skip)
    .limit(parseInt(limit))
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    data: files,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total,
      pages: Math.ceil(total / parseInt(limit))
    }
  });
}));

router.get('/:id', protect, asyncHandler(async (req, res) => {
  const file = await File.findById(req.params.id);
  if (!file) {
    return next(new AppError('File not found', 404));
  }

  const filePath = path.join(__dirname, '..', 'uploads', file.fileName);
  if (!fs.existsSync(filePath)) {
    return next(new AppError('File not found on disk', 404));
  }

  res.download(filePath, file.originalName);
}));

router.put('/:id', protect, asyncHandler(async (req, res) => {
  let file = await File.findById(req.params.id);
  if (!file) {
    return next(new AppError('File not found', 404));
  }

  const update = {};
  if (req.body.originalName) update.originalName = req.body.originalName;
  if (req.body.category) update.category = req.body.category;

  file = await File.findByIdAndUpdate(req.params.id, update, {
    new: true,
    runValidators: true
  });

  res.status(200).json({ success: true, data: file });
}));

router.delete('/:id', protect, authorize('admin'), asyncHandler(async (req, res) => {
  const file = await File.findById(req.params.id);
  if (!file) {
    return next(new AppError('File not found', 404));
  }

  const filePath = path.join(__dirname, '..', 'uploads', file.fileName);
  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }

  await File.findByIdAndDelete(req.params.id);
  res.status(200).json({ success: true, data: {} });
}));

module.exports = router;
