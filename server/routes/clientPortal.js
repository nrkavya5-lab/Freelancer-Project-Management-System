const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const asyncHandler = require('../middleware/asyncHandler');
const AppError = require('../utils/AppError');
const Client = require('../models/Client');
const Project = require('../models/Project');
const Invoice = require('../models/Invoice');
const File = require('../models/File');
const upload = require('../config/multer');

router.get('/projects', protect, authorize('client'), asyncHandler(async (req, res, next) => {
  const client = await Client.findOne({ user: req.user.id });
  if (!client) {
    return res.status(200).json({ success: true, data: [] });
  }

  const projects = await Project.find({ client: client._id })
    .sort({ createdAt: -1 });

  res.status(200).json({ success: true, data: projects });
}));

router.get('/invoices', protect, authorize('client'), asyncHandler(async (req, res, next) => {
  const client = await Client.findOne({ user: req.user.id });
  if (!client) {
    return res.status(200).json({ success: true, data: [] });
  }

  const invoices = await Invoice.find({ client: client._id })
    .sort({ createdAt: -1 });

  res.status(200).json({ success: true, data: invoices });
}));

router.post('/requirements', protect, authorize('client'), upload.single('file'), asyncHandler(async (req, res, next) => {
  if (!req.file) {
    return next(new AppError('Please upload a file', 400));
  }

  const file = await File.create({
    originalName: req.file.originalname,
    fileName: req.file.filename,
    mimeType: req.file.mimetype,
    size: req.file.size,
    category: 'document',
    project: req.body.project || null,
    uploadedBy: req.user.id
  });

  res.status(201).json({ success: true, data: file });
}));

module.exports = router;
