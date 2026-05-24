const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const asyncHandler = require('../middleware/asyncHandler');
const AppError = require('../utils/AppError');
const Invoice = require('../models/Invoice');
const Project = require('../models/Project');
const Task = require('../models/Task');
const TimeEntry = require('../models/TimeEntry');

router.get('/earnings', protect, asyncHandler(async (req, res) => {
  const year = parseInt(req.query.year) || new Date().getFullYear();

  const earnings = await Invoice.aggregate([
    {
      $match: {
        status: 'paid',
        paidDate: {
          $gte: new Date(`${year}-01-01`),
          $lte: new Date(`${year}-12-31`)
        }
      }
    },
    {
      $group: {
        _id: { $month: '$paidDate' },
        total: { $sum: '$total' },
        count: { $sum: 1 }
      }
    },
    { $sort: { _id: 1 } },
    {
      $project: {
        month: '$_id',
        total: 1,
        count: 1,
        _id: 0
      }
    }
  ]);

  res.status(200).json({ success: true, data: earnings });
}));

router.get('/project-completion', protect, asyncHandler(async (req, res) => {
  const projects = await Project.aggregate([
    { $group: { _id: '$status', count: { $sum: 1 } } },
    { $sort: { _id: 1 } }
  ]);

  const result = {};
  projects.forEach(p => { result[p._id] = p.count; });

  res.status(200).json({ success: true, data: result });
}));

router.get('/task-completion', protect, asyncHandler(async (req, res) => {
  const year = parseInt(req.query.year) || new Date().getFullYear();

  const tasks = await Task.aggregate([
    {
      $match: {
        status: 'completed',
        createdAt: {
          $gte: new Date(`${year}-01-01`),
          $lte: new Date(`${year}-12-31`)
        }
      }
    },
    {
      $group: {
        _id: { $month: '$createdAt' },
        count: { $sum: 1 }
      }
    },
    { $sort: { _id: 1 } },
    {
      $project: {
        month: '$_id',
        count: 1,
        _id: 0
      }
    }
  ]);

  res.status(200).json({ success: true, data: tasks });
}));

router.get('/productivity', protect, asyncHandler(async (req, res) => {
  const { groupBy = 'user' } = req.query;

  const groupField = groupBy === 'project' ? '$project' : '$user';

  const productivity = await TimeEntry.aggregate([
    {
      $group: {
        _id: groupField,
        totalDuration: { $sum: '$duration' },
        totalBillableAmount: {
          $sum: {
            $cond: [
              { $eq: ['$billable', true] },
              { $multiply: ['$duration', '$hourlyRate'] },
              0
            ]
          }
        },
        entryCount: { $sum: 1 }
      }
    },
    { $sort: { totalDuration: -1 } },
    {
      $lookup: {
        from: groupBy === 'project' ? 'projects' : 'users',
        localField: '_id',
        foreignField: '_id',
        as: 'details'
      }
    },
    { $unwind: { path: '$details', preserveNullAndEmptyArrays: true } },
    {
      $project: {
        _id: 0,
        id: '$_id',
        name: groupBy === 'project' ? '$details.title' : '$details.name',
        totalDuration: 1,
        totalBillableAmount: 1,
        entryCount: 1
      }
    }
  ]);

  res.status(200).json({ success: true, data: productivity });
}));

router.get('/pending-payments', protect, asyncHandler(async (req, res) => {
  const invoices = await Invoice.find({ status: { $ne: 'paid' } })
    .populate('client', 'name company email')
    .sort({ dueDate: 1 });

  const totalPending = invoices.reduce((sum, inv) => sum + inv.total, 0);

  res.status(200).json({
    success: true,
    data: {
      invoices,
      totalPending,
      count: invoices.length
    }
  });
}));

module.exports = router;
