const mongoose = require('mongoose');

const TimeEntrySchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Please add a user']
  },
  project: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project'
  },
  task: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Task'
  },
  description: {
    type: String
  },
  startTime: {
    type: Date
  },
  endTime: {
    type: Date
  },
  duration: {
    type: Number,
    default: 0
  },
  billable: {
    type: Boolean,
    default: true
  },
  hourlyRate: {
    type: Number,
    default: 0
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

TimeEntrySchema.index({ user: 1 });
TimeEntrySchema.index({ project: 1 });
TimeEntrySchema.index({ startTime: 1 });
TimeEntrySchema.index({ billable: 1 });

module.exports = mongoose.model('TimeEntry', TimeEntrySchema);
