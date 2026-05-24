const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const asyncHandler = require('../middleware/asyncHandler');
const AppError = require('../utils/AppError');
const Project = require('../models/Project');
const Task = require('../models/Task');
const Client = require('../models/Client');
const Invoice = require('../models/Invoice');
const Activity = require('../models/Activity');

router.get('/stats', protect, asyncHandler(async (req, res) => {
  const now = new Date();
  const sevenDaysLater = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

  const [
    totalProjects,
    tasksByStatus,
    activeClients,
    invoicesByStatus,
    totalEarned,
    upcomingDeadlinesCount
  ] = await Promise.all([
    Project.countDocuments({}),
    Task.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]),
    Client.countDocuments({ status: 'active' }),
    Invoice.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]),
    Invoice.aggregate([
      { $match: { status: 'paid' } },
      { $group: { _id: null, total: { $sum: '$total' } } }
    ]),
    Task.countDocuments({
      dueDate: { $gte: now, $lte: sevenDaysLater },
      status: { $ne: 'completed' }
    })
  ]);

  const tasks = { todo: 0, in_progress: 0, review: 0, completed: 0 };
  tasksByStatus.forEach(t => { tasks[t._id] = t.count; });

  const invoices = { paid: 0, unpaid: 0, partial: 0, overdue: 0 };
  invoicesByStatus.forEach(i => { invoices[i._id] = i.count; });

  const data = {
    totalProjects,
    tasks,
    activeClients,
    invoices,
    totalEarned: totalEarned.length > 0 ? totalEarned[0].total : 0,
    upcomingDeadlines: upcomingDeadlinesCount
  };

  res.status(200).json({ success: true, data });
}));

router.get('/recent-activity', protect, asyncHandler(async (req, res) => {
  const activities = await Activity.find({})
    .populate('user', 'name avatar')
    .sort({ createdAt: -1 })
    .limit(10);
  res.status(200).json({ success: true, data: activities });
}));

router.get('/upcoming-deadlines', protect, asyncHandler(async (req, res) => {
  const now = new Date();
  const sevenDaysLater = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

  const tasks = await Task.find({
    dueDate: { $gte: now, $lte: sevenDaysLater },
    status: { $ne: 'completed' }
  })
    .populate('project', 'title')
    .sort({ dueDate: 1 })
    .limit(10);

  res.status(200).json({ success: true, data: tasks });
}));

router.get('/monthly-earnings', protect, asyncHandler(async (req, res) => {
  const earnings = await Invoice.aggregate([
    { $match: { status: 'paid' } },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m', date: '$paidDate' } },
        amount: { $sum: '$total' }
      }
    },
    { $sort: { _id: 1 } },
    { $project: { month: '$_id', amount: 1, _id: 0 } }
  ]);
  res.status(200).json({ success: true, data: earnings });
}));

router.get('/invoice-status', protect, asyncHandler(async (req, res) => {
  const statuses = await Invoice.aggregate([
    { $group: { _id: '$status', count: { $sum: 1 } } }
  ]);

  const result = statuses.map(s => ({
    status: s._id,
    count: s.count,
    value: s.count
  }));

  res.status(200).json({ success: true, data: result });
}));

module.exports = router;
