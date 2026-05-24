const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const asyncHandler = require('../middleware/asyncHandler');
const AppError = require('../utils/AppError');
const TimeEntry = require('../models/TimeEntry');

router.post('/start', protect, asyncHandler(async (req, res) => {
  const activeEntry = await TimeEntry.findOne({
    user: req.user.id,
    endTime: null
  });

  if (activeEntry) {
    return next(new AppError('You already have a running timer. Stop it first.', 400));
  }

  const entry = await TimeEntry.create({
    user: req.user.id,
    project: req.body.project || null,
    task: req.body.task || null,
    description: req.body.description || '',
    startTime: new Date(),
    billable: req.body.billable !== undefined ? req.body.billable : true,
    hourlyRate: req.body.hourlyRate || 0
  });

  res.status(201).json({ success: true, data: entry });
}));

router.put('/stop/:id', protect, asyncHandler(async (req, res) => {
  const entry = await TimeEntry.findOne({
    _id: req.params.id,
    user: req.user.id
  });

  if (!entry) {
    return next(new AppError('Time entry not found', 404));
  }

  if (entry.endTime) {
    return next(new AppError('Timer already stopped', 400));
  }

  entry.endTime = new Date();
  entry.duration = Math.round((entry.endTime - entry.startTime) / 60000);
  await entry.save();

  res.status(200).json({ success: true, data: entry });
}));

router.post('/manual', protect, asyncHandler(async (req, res) => {
  const { startTime, endTime, duration } = req.body;

  if (!startTime || !endTime) {
    return next(new AppError('startTime and endTime are required', 400));
  }

  const calculatedDuration = duration || Math.round((new Date(endTime) - new Date(startTime)) / 60000);

  const entry = await TimeEntry.create({
    user: req.user.id,
    project: req.body.project || null,
    task: req.body.task || null,
    description: req.body.description || '',
    startTime: new Date(startTime),
    endTime: new Date(endTime),
    duration: calculatedDuration,
    billable: req.body.billable !== undefined ? req.body.billable : true,
    hourlyRate: req.body.hourlyRate || 0
  });

  res.status(201).json({ success: true, data: entry });
}));

router.get('/', protect, asyncHandler(async (req, res) => {
  const { user, project, startDate, endDate, page = 1, limit = 20 } = req.query;
  const query = {};

  if (user) query.user = user;
  if (project) query.project = project;
  if (startDate || endDate) {
    query.startTime = {};
    if (startDate) query.startTime.$gte = new Date(startDate);
    if (endDate) query.startTime.$lte = new Date(endDate);
  }

  const skip = (parseInt(page) - 1) * parseInt(limit);
  const total = await TimeEntry.countDocuments(query);
  const entries = await TimeEntry.find(query)
    .populate('project', 'title')
    .populate('task', 'title')
    .skip(skip)
    .limit(parseInt(limit))
    .sort({ startTime: -1 });

  res.status(200).json({
    success: true,
    data: entries,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total,
      pages: Math.ceil(total / parseInt(limit))
    }
  });
}));

router.put('/:id', protect, asyncHandler(async (req, res) => {
  let entry = await TimeEntry.findById(req.params.id);
  if (!entry) {
    return next(new AppError('Time entry not found', 404));
  }

  if (entry.user.toString() !== req.user.id && req.user.role !== 'admin') {
    return next(new AppError('Not authorized to update this entry', 403));
  }

  entry = await TimeEntry.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true
  });

  res.status(200).json({ success: true, data: entry });
}));

router.delete('/:id', protect, asyncHandler(async (req, res) => {
  const entry = await TimeEntry.findById(req.params.id);
  if (!entry) {
    return next(new AppError('Time entry not found', 404));
  }

  if (entry.user.toString() !== req.user.id && req.user.role !== 'admin') {
    return next(new AppError('Not authorized to delete this entry', 403));
  }

  await TimeEntry.findByIdAndDelete(req.params.id);
  res.status(200).json({ success: true, data: {} });
}));

router.get('/report', protect, asyncHandler(async (req, res) => {
  const { groupBy = 'day', startDate, endDate, user, project } = req.query;
  const match = {};

  if (user) match.user = require('mongoose').Types.ObjectId.isValid(user) ? new require('mongoose').Types.ObjectId(user) : user;
  if (project) match.project = require('mongoose').Types.ObjectId.isValid(project) ? new require('mongoose').Types.ObjectId(project) : project;
  if (startDate || endDate) {
    match.startTime = {};
    if (startDate) match.startTime.$gte = new Date(startDate);
    if (endDate) match.startTime.$lte = new Date(endDate);
  }

  let dateFormat;
  if (groupBy === 'day') dateFormat = '%Y-%m-%d';
  else if (groupBy === 'week') dateFormat = '%Y-%U';
  else dateFormat = '%Y-%m';

  const report = await TimeEntry.aggregate([
    { $match: match },
    {
      $group: {
        _id: { $dateToString: { format: dateFormat, date: '$startTime' } },
        totalDuration: { $sum: '$duration' },
        totalBillable: {
          $sum: {
            $cond: [
              { $eq: ['$billable', true] },
              { $multiply: ['$duration', '$hourlyRate'] },
              0
            ]
          }
        },
        count: { $sum: 1 }
      }
    },
    { $sort: { _id: 1 } },
    {
      $project: {
        period: '$_id',
        totalDuration: 1,
        totalBillable: 1,
        count: 1,
        _id: 0
      }
    }
  ]);

  res.status(200).json({ success: true, data: report });
}));

module.exports = router;
