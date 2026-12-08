const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const config = require('config');
const User = require('../models/User');

const secret = () => process.env.JWT_SECRET || config.get('jwtSecret');
const publicUser = user => ({ id: user._id, name: user.name, email: user.email, location: user.location });

router.post('/signup', async (req, res) => {
  try {
    const { name, email, password, x, y } = req.body;
    if (!name || !email || !password) return res.status(400).json({ message: 'Name, email and password are required.' });
    if (password.length < 6) return res.status(400).json({ message: 'Password must contain at least 6 characters.' });
    const normalizedEmail = String(email).trim().toLowerCase();
    if (await User.findOne({ email: normalizedEmail })) return res.status(409).json({ message: 'An account with this email already exists.' });
    const hashed = await bcrypt.hash(password, 12);
    const user = await User.create({
      name: String(name).trim(), email: normalizedEmail, password: hashed,
      location: { x: Number.isFinite(Number(x)) ? Number(x) : 5, y: Number.isFinite(Number(y)) ? Number(y) : 5 }
    });
    const token = jwt.sign({ id: user._id, email: user.email }, secret(), { expiresIn: '7d' });
    res.status(201).json({ token, user: publicUser(user) });
  } catch (error) {
    console.error('Signup:', error);
    res.status(500).json({ message: 'Unable to create account.' });
  }
});

router.post('/signin', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'Email and password are required.' });
    const user = await User.findOne({ email: String(email).trim().toLowerCase() }).select('+password');
    if (!user || !(await bcrypt.compare(password, user.password))) return res.status(401).json({ message: 'Invalid email or password.' });
    const token = jwt.sign({ id: user._id, email: user.email }, secret(), { expiresIn: '7d' });
    res.json({ token, user: publicUser(user) });
  } catch (error) {
    console.error('Signin:', error);
    res.status(500).json({ message: 'Unable to sign in.' });
  }
});

module.exports = router;
