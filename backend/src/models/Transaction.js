const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  type: {
    type: String,
    enum: ['income', 'expense'],
    required: true
  },
  amount: {
    type: Number,
    required: true
  },
  category: {
    type: String,
    enum: ['Food', 'Rent', 'Travel', 'Shopping', 'Others', 'Salary', 'Investment', 'Refund'],
    required: true
  },
  date: {
    type: Date,
    default: Date.now,
    required: true
  },
  description: {
    type: String,
    trim: true,
    maxlength: 200
  },
  // Blockchain Data Integrity Fields
  hash: {
    type: String,
    required: true
  },
  previousHash: {
    type: String,
    required: true,
    default: 'genesis'
  }
}, { timestamps: true });

module.exports = mongoose.model('Transaction', transactionSchema);
