const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { protect } = require('../middleware/auth');
const tokenFor = user => jwt.sign({ sub: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '1d' });
const publicUser = user => ({ id: user._id, name: user.name, email: user.email, role: user.role });
router.post('/register', async (req, res, next) => { try {
  const { name, email, password } = req.body;
  if (!name?.trim() || !/^\S+@\S+\.\S+$/.test(email || '') || typeof password !== 'string' || password.length < 8) return res.status(400).json({ message: 'Enter a name, valid email and password of at least 8 characters.' });
  if (await User.exists({ email: email.toLowerCase().trim() })) return res.status(409).json({ message: 'An account with this email already exists.' });
  const user = await User.create({ name: name.trim(), email: email.toLowerCase().trim(), passwordHash: await bcrypt.hash(password, 12) });
  res.status(201).json({ token: tokenFor(user), user: publicUser(user) });
} catch (e) { next(e); } });
router.post('/login', async (req, res, next) => { try {
  const email = String(req.body.email || '').toLowerCase().trim(), password = req.body.password;
  const user = await User.findOne({ email }).select('+passwordHash');
  if (!user || typeof password !== 'string' || !(await bcrypt.compare(password, user.passwordHash))) return res.status(401).json({ message: 'Invalid email or password.' });
  res.json({ token: tokenFor(user), user: publicUser(user) });
} catch (e) { next(e); } });
router.get('/me', protect, (req, res) => res.json({ user: publicUser(req.user) }));
module.exports = router;
