const mongoose = require('mongoose');

const PaymentSchema = new mongoose.Schema({
  invoice: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Invoice',
    required: [true, 'Please add an invoice']
  },
  amount: {
    type: Number,
    required: [true, 'Please add an amount']
  },
  method: {
    type: String,
    enum: ['cash', 'bank', 'card', 'online', 'other'],
    default: 'bank'
  },
  date: {
    type: Date,
    default: Date.now
  },
  transactionId: {
    type: String
  },
  notes: {
    type: String
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

PaymentSchema.index({ invoice: 1 });
PaymentSchema.index({ date: 1 });

module.exports = mongoose.model('Payment', PaymentSchema);
