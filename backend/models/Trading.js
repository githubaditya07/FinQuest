const mongoose = require('mongoose');

const tradingSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  portfolio: {
    type: Map,
    of: {
      qty: Number,
      avgPrice: Number
    },
    default: {}
  },
  wallet: {
    type: Number,
    default: 10000
  },
  trades: [{
    symbol: String,
    type: {
      type: String,
      enum: ['buy', 'sell']
    },
    quantity: Number,
    price: Number,
    timestamp: {
      type: Date,
      default: Date.now
    }
  }],
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Trading', tradingSchema);
