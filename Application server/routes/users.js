const express = require('express');
const router = express.Router();
const auth = require('../middleware/middleware');
const User = require('../models/User');

router.get('/me', auth, async (req, res) => {
  const user = await User.findById(req.user.id).select('-password');
  if (!user) return res.status(404).json({ message: 'User not found.' });
  res.json({ user });
});

router.patch('/location', auth, async (req, res) => {
  const x = Number(req.body.x), y = Number(req.body.y);
  if (!Number.isFinite(x) || !Number.isFinite(y)) return res.status(400).json({ message: 'Valid x and y coordinates are required.' });
  const user = await User.findByIdAndUpdate(req.user.id, { location: { x, y } }, { new: true }).select('-password');
  res.json({ user });
});

module.exports = router;
