const express = require('express');
const Trading = require('../models/Trading');
const User = require('../models/User');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// Get user trading account
router.get('/account', authMiddleware, async (req, res) => {
  try {
    let trading = await Trading.findOne({ userId: req.userId });

    if (!trading) {
      trading = new Trading({
        userId: req.userId,
        wallet: 10000,
        portfolio: {}
      });
      await trading.save();
    }

    res.json({
      success: true,
      trading
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching trading account',
      error: error.message
    });
  }
});

// Buy stock
router.post('/buy', authMiddleware, async (req, res) => {
  try {
    const { symbol, quantity, price } = req.body;

    let trading = await Trading.findOne({ userId: req.userId });
    if (!trading) {
      trading = new Trading({
        userId: req.userId,
        wallet: 10000,
        portfolio: {}
      });
    }

    const totalCost = quantity * price;

    if (trading.wallet < totalCost) {
      return res.status(400).json({
        success: false,
        message: 'Insufficient balance'
      });
    }

    trading.wallet -= totalCost;

    if (!trading.portfolio.has(symbol)) {
      trading.portfolio.set(symbol, { qty: 0, avgPrice: 0 });
    }

    let stock = trading.portfolio.get(symbol);
    stock.avgPrice = ((stock.avgPrice * stock.qty) + (price * quantity)) / (stock.qty + quantity);
    stock.qty += quantity;
    trading.portfolio.set(symbol, stock);

    // Record trade
    trading.trades.push({
      symbol,
      type: 'buy',
      quantity,
      price
    });

    await trading.save();

    res.json({
      success: true,
      message: 'Stock purchased successfully',
      trading
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error buying stock',
      error: error.message
    });
  }
});

// Sell stock
router.post('/sell', authMiddleware, async (req, res) => {
  try {
    const { symbol, quantity, price } = req.body;

    const trading = await Trading.findOne({ userId: req.userId });
    if (!trading) {
      return res.status(404).json({
        success: false,
        message: 'Trading account not found'
      });
    }

    const stock = trading.portfolio.get(symbol);
    if (!stock || stock.qty < quantity) {
      return res.status(400).json({
        success: false,
        message: 'Insufficient stock quantity'
      });
    }

    const totalProceeds = quantity * price;
    trading.wallet += totalProceeds;

    stock.qty -= quantity;
    if (stock.qty === 0) {
      trading.portfolio.delete(symbol);
    } else {
      trading.portfolio.set(symbol, stock);
    }

    // Record trade
    trading.trades.push({
      symbol,
      type: 'sell',
      quantity,
      price
    });

    await trading.save();

    res.json({
      success: true,
      message: 'Stock sold successfully',
      trading
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error selling stock',
      error: error.message
    });
  }
});

module.exports = router;
