const mongoose = require('mongoose');

const ClientSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please add a client name'],
    trim: true
  },
  email: {
    type: String,
    required: [true, 'Please add an email']
  },
  phone: {
    type: String
  },
  company: {
    type: String
  },
  address: {
    type: String
  },
  website: {
    type: String
  },
  notes: {
    type: String
  },
  status: {
    type: String,
    enum: ['active', 'inactive'],
    default: 'active'
  },
  avatar: {
    type: String,
    default: ''
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

ClientSchema.index({ status: 1 });
ClientSchema.index({ name: 'text', email: 'text', company: 'text' });

module.exports = mongoose.model('Client', ClientSchema);
