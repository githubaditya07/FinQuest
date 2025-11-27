const express = require('express');
const User = require('../models/User');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// Get user goal
router.get('/', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    res.json({
      success: true,
      goal: user.goal
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching goal',
      error: error.message
    });
  }
});

// Update goal
router.put('/', authMiddleware, async (req, res) => {
  try {
    const { name, target } = req.body;
    const user = await User.findById(req.userId);

    if (name) user.goal.name = name;
    if (target) {
      user.goal.target = target;
      user.goal.saved = 0; // Reset progress when changing goal
    }

    await user.save();

    res.json({
      success: true,
      message: 'Goal updated successfully',
      goal: user.goal
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating goal',
      error: error.message
    });
  }
});

module.exports = router;
