const express = require('express');
const crypto = require('crypto');
const { protect } = require('../middleware/auth');
const Transaction = require('../models/Transaction');

const router = express.Router();

// Helper function to calculate SHA-256 hash
const calculateHash = (user, type, amount, category, previousHash) => {
  return crypto.createHash('sha256').update(user + type + amount + category + previousHash).digest('hex');
};

// @desc    Get all transactions for logged in user (with optional filters)
// @route   GET /api/transactions
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    let query = { user: req.user.id };
    
    // Add filters
    if (req.query.type) query.type = req.query.type;
    if (req.query.category) query.category = req.query.category;
    if (req.query.startDate && req.query.endDate) {
      query.date = { 
        $gte: new Date(req.query.startDate), 
        $lte: new Date(req.query.endDate) 
      };
    }

    const transactions = await Transaction.find(query).sort('-date');
    res.status(200).json({ success: true, count: transactions.length, data: transactions });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// @desc    Add new transaction (Blockchain Integrated)
// @route   POST /api/transactions
// @access  Private
router.post('/', protect, async (req, res) => {
  try {
    req.body.user = req.user.id;

    // BLOCKCHAIN LOGIC: Fetch the latest transaction to get the previousHash
    const lastTransaction = await Transaction.findOne({ user: req.user.id }).sort({ _id: -1 });
    const previousHash = lastTransaction ? lastTransaction.hash : 'genesis';

    // Compute cryptographic signature for data integrity
    const newHash = calculateHash(
      req.user.id, 
      req.body.type, 
      req.body.amount, 
      req.body.category, 
      previousHash
    );

    req.body.previousHash = previousHash;
    req.body.hash = newHash;

    const transaction = await Transaction.create(req.body);
    res.status(201).json({ success: true, data: transaction });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// @desc    Update transaction
// @route   PUT /api/transactions/:id
// @access  Private
router.put('/:id', protect, async (req, res) => {
  try {
    let transaction = await Transaction.findById(req.params.id);
    if (!transaction) return res.status(404).json({ success: false, error: 'Transaction not found' });
    
    // Make sure user owns transaction
    if (transaction.user.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(401).json({ success: false, error: 'Not authorized to update this transaction' });
    }

    transaction = await Transaction.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    res.status(200).json({ success: true, data: transaction });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// @desc    Delete transaction
// @route   DELETE /api/transactions/:id
// @access  Private
router.delete('/:id', protect, async (req, res) => {
  try {
    const transaction = await Transaction.findById(req.params.id);
    if (!transaction) return res.status(404).json({ success: false, error: 'Transaction not found' });
    
    // Make sure user owns transaction
    if (transaction.user.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(401).json({ success: false, error: 'Not authorized to delete this transaction' });
    }

    await transaction.deleteOne();
    res.status(200).json({ success: true, data: {} });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

module.exports = router;
