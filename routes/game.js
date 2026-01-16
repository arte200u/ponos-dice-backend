const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Game = require('../models/Game');

// Play dice game
router.post('/play', async (req, res) => {
  try {
    const { telegram_id, roll, prediction, target, bet_amount, multiplier, won, win_amount, demo_mode } = req.body;

    const user = await User.findOne({ telegram_id });
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Оновлюємо баланс
    if (demo_mode) {
      if (won) {
        user.demo_balance += win_amount;
      } else {
        user.demo_balance -= bet_amount;
      }
    } else {
      if (won) {
        user.balance += win_amount;
        user.total_won += win_amount;
      } else {
        user.balance -= bet_amount;
        user.total_lost += bet_amount;
        
        // Нараховуємо RefShare рефереру
        if (user.referred_by) {
          const referrer = await User.findOne({ referral_code: user.referred_by });
          if (referrer) {
            const refSharePercent = getRefSharePercent(referrer.level);
            const refEarning = bet_amount * (refSharePercent / 100);
            referrer.balance += refEarning;
            referrer.referral_earnings += refEarning;
            await referrer.save();
          }
        }
      }
      user.total_wagered += bet_amount;
    }

    await user.save();

    // Зберігаємо гру в історію
    const game = new Game({
      user_id: telegram_id,
      roll,
      prediction,
      target,
      bet_amount,
      multiplier,
      won,
      win_amount: won ? win_amount : 0,
      demo_mode
    });

    await game.save();

    res.json({
      success: true,
      balance: demo_mode ? user.demo_balance : user.balance,
      game
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get game history
router.get('/history/:telegram_id', async (req, res) => {
  try {
    const games = await Game.find({ user_id: req.params.telegram_id })
      .sort({ created_at: -1 })
      .limit(50);
    
    res.json(games);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get referrals
router.get('/referrals/:telegram_id', async (req, res) => {
  try {
    const user = await User.findOne({ telegram_id: req.params.telegram_id });
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const referrals = await User.find({ referred_by: user.referral_code });
    
    res.json({
      referrals,
      total_earnings: user.referral_earnings
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Helper function для RefShare відсотка
function getRefSharePercent(level) {
  const levels = {
    'Bronze': 30,
    'Silver': 40,
    'Gold': 50,
    'Platinum': 60
  };
  return levels[level] || 30;
}

module.exports = router;