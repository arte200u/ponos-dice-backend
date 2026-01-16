const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Генерація реферального коду
function generateReferralCode() {
  return 'PONOS' + Math.random().toString(36).substr(2, 6).toUpperCase();
}

// Register/Login through Telegram
router.post('/telegram', async (req, res) => {
  try {
    const { telegram_id, username, first_name, last_name, referral_code } = req.body;

    // Перевіряємо чи користувач існує
    let user = await User.findOne({ telegram_id });

    if (!user) {
      // Створюємо нового користувача
      const newReferralCode = generateReferralCode();
      
      user = new User({
        telegram_id,
        username: username || `user${telegram_id}`,
        first_name,
        last_name,
        referral_code: newReferralCode,
        referred_by: referral_code || null
      });

      // Якщо є реферальний код - нараховуємо бонус рефереру
      if (referral_code) {
        const referrer = await User.findOne({ referral_code });
        if (referrer) {
          referrer.balance += 10; // Бонус за реферала
          await referrer.save();
        }
      }

      await user.save();
    }

    // Створюємо JWT токен
    const payload = {
      user: {
        id: user._id,
        telegram_id: user.telegram_id
      }
    };

    jwt.sign(
      payload,
      process.env.JWT_SECRET,
      { expiresIn: '30d' },
      (err, token) => {
        if (err) throw err;
        res.json({
          token,
          user: {
            id: user._id,
            telegram_id: user.telegram_id,
            username: user.username,
            balance: user.balance,
            demo_balance: user.demo_balance,
            referral_code: user.referral_code,
            level: user.level
          }
        });
      }
    );
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get user profile
router.get('/profile', async (req, res) => {
  try {
    const token = req.header('x-auth-token');
    if (!token) {
      return res.status(401).json({ message: 'No token' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.user.id).select('-__v');
    
    res.json(user);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;