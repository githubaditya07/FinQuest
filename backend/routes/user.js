const express = require('express');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// Get user profile
router.get('/profile', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('-password');
    res.json({
      success: true,
      user
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching profile',
      error: error.message
    });
  }
});

// Update user settings
router.put('/settings', authMiddleware, async (req, res) => {
  try {
    const { username, dailyBudget, monthlyBudget, wallet, goal } = req.body;
    const user = await User.findById(req.userId);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (username) user.username = username;
    if (dailyBudget) user.dailyBudget = dailyBudget;
    if (monthlyBudget) user.monthlyBudget = monthlyBudget;
    if (wallet !== undefined) user.wallet = wallet;
    
    if (goal) {
      if (goal.name) user.goal.name = goal.name;
      if (goal.target) user.goal.target = goal.target;
      if (goal.name) user.goal.saved = 0; // Reset saved when goal changes
    }

    user.updatedAt = new Date();
    await user.save();

    res.json({
      success: true,
      message: 'Settings updated successfully',
      user
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating settings',
      error: error.message
    });
  }
});

// Reset user data
router.post('/reset', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.userId);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Reset to default values
    user.dailyBudget = 500;
    user.monthlyBudget = 10000;
    user.wallet = 10000;
    user.xp = 1200;
    user.goal = {
      name: "New Headphones 🎧",
      target: 3000,
      saved: 0
    };
    user.challengeFoodActive = false;
    user.challengeFoodDays = 0;
    user.habits = {
      trackExpense: false,
      delayPurchase: false,
      review: false
    };

    await user.save();

    res.json({
      success: true,
      message: 'User data reset successfully',
      user
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error resetting data',
      error: error.message
    });
  }
});

module.exports = router;
