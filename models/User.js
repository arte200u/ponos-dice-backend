const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  telegram_id: {
    type: String,
    required: true,
    unique: true
  },
  username: {
    type: String,
    required: true
  },
  first_name: String,
  last_name: String,
  balance: {
    type: Number,
    default: 0
  },
  demo_balance: {
    type: Number,
    default: 10000
  },
  referral_code: {
    type: String,
    unique: true,
    required: true
  },
  referred_by: {
    type: String,
    default: null
  },
  referral_earnings: {
    type: Number,
    default: 0
  },
  total_wagered: {
    type: Number,
    default: 0
  },
  total_won: {
    type: Number,
    default: 0
  },
  total_lost: {
    type: Number,
    default: 0
  },
  level: {
    type: String,
    enum: ['Bronze', 'Silver', 'Gold', 'Platinum'],
    default: 'Bronze'
  },
  created_at: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('User', userSchema);