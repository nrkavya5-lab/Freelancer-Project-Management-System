const mongoose = require('mongoose');

const FileSchema = new mongoose.Schema({
  originalName: {
    type: String,
    required: [true, 'Please add an original file name']
  },
  fileName: {
    type: String,
    required: [true, 'Please add a stored file name']
  },
  mimeType: {
    type: String
  },
  size: {
    type: Number
  },
  category: {
    type: String,
    enum: ['document', 'image', 'zip', 'other'],
    default: 'other'
  },
  project: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project'
  },
  uploadedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  version: {
    type: Number,
    default: 1
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

FileSchema.index({ project: 1 });
FileSchema.index({ category: 1 });
FileSchema.index({ uploadedBy: 1 });

module.exports = mongoose.model('File', FileSchema);
