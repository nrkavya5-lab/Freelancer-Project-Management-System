const mongoose = require('mongoose');

const ActivitySchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  action: {
    type: String,
    enum: ['create', 'update', 'delete'],
    required: [true, 'Please add an action']
  },
  resource: {
    type: String,
    required: [true, 'Please add a resource type']
  },
  resourceId: {
    type: mongoose.Schema.Types.ObjectId,
    required: [true, 'Please add a resource ID']
  },
  details: {
    type: mongoose.Schema.Types.Mixed
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

ActivitySchema.index({ user: 1 });
ActivitySchema.index({ resource: 1 });
ActivitySchema.index({ resourceId: 1 });
ActivitySchema.index({ createdAt: 1 });

module.exports = mongoose.model('Activity', ActivitySchema);
