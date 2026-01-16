const mongoose = require('mongoose');

const gameSchema = new mongoose.Schema({
  user_id: {
    type: String,
    required: true
  },
  roll: {
    type: Number,
    required: true
  },
  prediction: {
    type: String,
    enum: ['over', 'under'],
    required: true
  },
  target: {
    type: Number,
    required: true
  },
  bet_amount: {
    type: Number,
    required: true
  },
  multiplier: {
    type: Number,
    required: true
  },
  won: {
    type: Boolean,
    required: true
  },
  win_amount: {
    type: Number,
    default: 0
  },
  demo_mode: {
    type: Boolean,
    default: false
  },
  created_at: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Game', gameSchema);