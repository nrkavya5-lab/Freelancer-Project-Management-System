const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const asyncHandler = require('../middleware/asyncHandler');
const AppError = require('../utils/AppError');
const Client = require('../models/Client');
const Project = require('../models/Project');
const Invoice = require('../models/Invoice');
const User = require('../models/User');

router.get('/', protect, asyncHandler(async (req, res) => {
  const { search, status, page = 1, limit = 10 } = req.query;
  const query = {};

  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
      { company: { $regex: search, $options: 'i' } }
    ];
  }

  if (status) query.status = status;

  const skip = (parseInt(page) - 1) * parseInt(limit);
  const total = await Client.countDocuments(query);
  const clients = await Client.find(query)
    .populate('createdBy', 'name')
    .skip(skip)
    .limit(parseInt(limit))
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    data: clients,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total,
      pages: Math.ceil(total / parseInt(limit))
    }
  });
}));

router.get('/:id', protect, asyncHandler(async (req, res) => {
  const client = await Client.findById(req.params.id).populate('createdBy', 'name');
  if (!client) {
    return next(new AppError('Client not found', 404));
  }
  res.status(200).json({ success: true, data: client });
}));

router.post('/', protect, asyncHandler(async (req, res) => {
  req.body.createdBy = req.user.id;
  const client = await Client.create(req.body);
  res.status(201).json({ success: true, data: client });
}));

router.put('/:id', protect, asyncHandler(async (req, res) => {
  let client = await Client.findById(req.params.id);
  if (!client) {
    return next(new AppError('Client not found', 404));
  }
  client = await Client.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true
  });
  res.status(200).json({ success: true, data: client });
}));

router.delete('/:id', protect, authorize('admin'), asyncHandler(async (req, res) => {
  const client = await Client.findById(req.params.id);
  if (!client) {
    return next(new AppError('Client not found', 404));
  }

  const projectCount = await Project.countDocuments({ client: req.params.id });
  if (projectCount > 0) {
    return next(new AppError(`Cannot delete client with ${projectCount} existing project(s). Remove or reassign projects first.`, 400));
  }

  await Client.findByIdAndDelete(req.params.id);
  res.status(200).json({ success: true, data: {} });
}));

router.get('/:id/projects', protect, asyncHandler(async (req, res) => {
  const { status, page = 1, limit = 10 } = req.query;
  const query = { client: req.params.id };

  if (status) query.status = status;

  const skip = (parseInt(page) - 1) * parseInt(limit);
  const total = await Project.countDocuments(query);
  const projects = await Project.find(query)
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

router.get('/:id/payments', protect, asyncHandler(async (req, res) => {
  const invoices = await Invoice.find({ client: req.params.id })
    .populate({
      path: 'payments',
      model: 'Payment',
      options: { sort: { date: -1 } }
    })
    .sort({ createdAt: -1 });

  res.status(200).json({ success: true, data: invoices });
}));

module.exports = router;
