const mongoose = require('mongoose');

const expenseSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  amount: {
    type: Number,
    required: true
  },
  category: {
    type: String,
    enum: ['food', 'shopping', 'travel', 'subscriptions', 'other'],
    required: true
  },
  mood: {
    type: String,
    enum: ['happy', 'sad', 'stressed', 'bored'],
    required: true
  },
  note: {
    type: String,
    default: ''
  },
  date: {
    type: Date,
    default: Date.now
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Index for quick queries by userId and date
expenseSchema.index({ userId: 1, date: 1 });

module.exports = mongoose.model('Expense', expenseSchema);
