const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { OAuth2Client } = require('google-auth-library');
const User = require('../models/User');
const crypto = require('crypto');

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

const generateToken = (user) => {
  return jwt.sign(
    { id: user._id, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
};

// POST /api/auth/register
exports.register = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters.' });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    const salt = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash(password, salt);

    const defaultCoupons = parseInt(process.env.DEFAULT_COUPONS, 10) || 30;

    const user = await User.create({
      email: email.toLowerCase(),
      password: hashedPassword,
      totalCoupons: defaultCoupons,
      couponsRemaining: defaultCoupons,
      couponsUsed: 0,
    });

    const token = generateToken(user);

    res.status(201).json({
      message: 'Registration successful.',
      token,
      user: {
        id: user._id,
        email: user.email,
        totalCoupons: user.totalCoupons,
        couponsRemaining: user.couponsRemaining,
        couponsUsed: user.couponsUsed,
      },
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ message: 'Server error. Please try again later.' });
  }
};

// POST /api/auth/login
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const token = generateToken(user);

    res.json({
      message: 'Login successful.',
      token,
      user: {
        id: user._id,
        email: user.email,
        totalCoupons: user.totalCoupons,
        couponsRemaining: user.couponsRemaining,
        couponsUsed: user.couponsUsed,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error. Please try again later.' });
  }
};

// POST /api/auth/google
exports.googleAuth = async (req, res) => {
  try {
    const { credential } = req.body;

    if (!credential) {
      return res.status(400).json({ message: 'Google credential is required.' });
    }

    // Verify the Google ID token
    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();
    const email = payload.email.toLowerCase();

    // Check if user already exists
    let user = await User.findOne({ email });

    if (!user) {
      // Create a new user with a random password (Google-only auth)
      const randomPassword = crypto.randomBytes(32).toString('hex');
      const salt = await bcrypt.genSalt(12);
      const hashedPassword = await bcrypt.hash(randomPassword, salt);
      const defaultCoupons = parseInt(process.env.DEFAULT_COUPONS, 10) || 30;

      user = await User.create({
        email,
        password: hashedPassword,
        totalCoupons: defaultCoupons,
        couponsRemaining: defaultCoupons,
        couponsUsed: 0,
      });
    }

    const token = generateToken(user);

    res.json({
      message: 'Google login successful.',
      token,
      user: {
        id: user._id,
        email: user.email,
        totalCoupons: user.totalCoupons,
        couponsRemaining: user.couponsRemaining,
        couponsUsed: user.couponsUsed,
      },
    });
  } catch (error) {
    console.error('Google auth error:', error);
    res.status(401).json({ message: 'Google authentication failed. Please try again.', details: error.message });
  }
};

