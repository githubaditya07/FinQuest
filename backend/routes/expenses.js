const express = require('express');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const authMiddleware = require('../middleware/auth');
const supabase = require('../supabaseClient');

const router = express.Router();

// Add expense (stores expense in Supabase table 'expenses', updates user in Mongo)
router.post('/', authMiddleware, [
  body('amount').isFloat({ min: 0 }).withMessage('Valid amount required'),
  body('category').isIn(['food', 'shopping', 'travel', 'subscriptions', 'other']).withMessage('Invalid category'),
  body('mood').isIn(['happy', 'sad', 'stressed', 'bored']).withMessage('Invalid mood')
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }

  try {
    const { amount, category, mood, note } = req.body;
    // Insert into Supabase
    const { data, error } = await supabase
      .from('expenses')
      .insert([{ user_id: req.userId.toString(), amount, category, mood, note: note || '', date: new Date() }])
      .select();

    if (error) {
      console.error('Supabase insert error:', error);
      return res.status(500).json({ success: false, message: 'Error saving expense', error: error.message });
    }

    // Update user wallet & xp in MongoDB
    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    user.wallet -= amount;
    if (user.wallet < 0) user.wallet = 0;

    // Compute today's total from Supabase to apply XP/goal logic
    const start = new Date();
    start.setHours(0,0,0,0);
    const end = new Date(start);
    end.setDate(end.getDate() + 1);

    const { data: todayRows, error: fetchErr } = await supabase
      .from('expenses')
      .select('amount')
      .eq('user_id', req.userId.toString())
      .gte('date', start.toISOString())
      .lt('date', end.toISOString());

    if (fetchErr) console.warn('Supabase fetch today error:', fetchErr.message || fetchErr);

    const total = (todayRows || []).reduce((s, r) => s + Number(r.amount || 0), 0);

    if (total <= user.dailyBudget) {
      user.goal.saved = Math.min(user.goal.target, user.goal.saved + 100);
      user.xp += 20;
    } else {
      user.xp = Math.max(0, user.xp - 10);
    }

    user.habits = user.habits || {};
    user.habits.trackExpense = true;
    await user.save();

    res.status(201).json({
      success: true,
      message: 'Expense added successfully',
      expense: data && data[0] ? data[0] : null,
      user: {
        xp: user.xp,
        wallet: user.wallet,
        goal: user.goal
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Error adding expense', error: error.message });
  }
});

// Get today's expenses
router.get('/today', authMiddleware, async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0,0,0,0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const { data, error } = await supabase
      .from('expenses')
      .select('*')
      .eq('user_id', req.userId.toString())
      .gte('date', today.toISOString())
      .lt('date', tomorrow.toISOString())
      .order('date', { ascending: false });

    if (error) return res.status(500).json({ success: false, message: 'Error fetching expenses', error: error.message });

    res.json({ success: true, expenses: data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching expenses', error: error.message });
  }
});

// Get all expenses
router.get('/', authMiddleware, async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('expenses')
      .select('*')
      .eq('user_id', req.userId.toString())
      .order('date', { ascending: false });

    if (error) return res.status(500).json({ success: false, message: 'Error fetching expenses', error: error.message });

    res.json({ success: true, expenses: data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching expenses', error: error.message });
  }
});

// Delete expense
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const { data: rows, error: fetchErr } = await supabase
      .from('expenses')
      .select('*')
      .eq('id', req.params.id)
      .eq('user_id', req.userId.toString());

    if (fetchErr) return res.status(500).json({ success: false, message: 'Error finding expense', error: fetchErr.message });
    if (!rows || rows.length === 0) return res.status(404).json({ success: false, message: 'Expense not found' });

    const expense = rows[0];

    // Refund in MongoDB user wallet
    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    user.wallet += Number(expense.amount || 0);
    await user.save();

    const { error: delErr } = await supabase.from('expenses').delete().eq('id', req.params.id).eq('user_id', req.userId.toString());
    if (delErr) return res.status(500).json({ success: false, message: 'Error deleting expense', error: delErr.message });

    res.json({ success: true, message: 'Expense deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error deleting expense', error: error.message });
  }
});

module.exports = router;
