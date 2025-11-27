const mongoose = require('mongoose');
const bcryptjs = require('bcryptjs');

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true
  },
  password: {
    type: String,
    required: true
  },
  dailyBudget: {
    type: Number,
    default: 500
  },
  monthlyBudget: {
    type: Number,
    default: 10000
  },
  wallet: {
    type: Number,
    default: 10000
  },
  xp: {
    type: Number,
    default: 1200
  },
  goal: {
    name: {
      type: String,
      default: "New Headphones 🎧"
    },
    target: {
      type: Number,
      default: 3000
    },
    saved: {
      type: Number,
      default: 0
    }
  },
  challengeFoodActive: {
    type: Boolean,
    default: false
  },
  challengeFoodDays: {
    type: Number,
    default: 0
  },
  habits: {
    trackExpense: Boolean,
    delayPurchase: Boolean,
    review: Boolean
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcryptjs.genSalt(10);
    this.password = await bcryptjs.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Compare password method
userSchema.methods.comparePassword = async function(passwordToCheck) {
  return await bcryptjs.compare(passwordToCheck, this.password);
};

module.exports = mongoose.model('User', userSchema);
