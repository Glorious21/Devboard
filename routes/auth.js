// routes/auth.js
import express from 'express';
import bcrypt from 'bcrypt';
import passport from 'passport';
import pool from '../config/db.js';        // ← was missing

const authRouter = express.Router();

// GET /auth/signup — show signup form
authRouter.get('/signup', (req, res) => {
  res.render('auth/signup');
});

// POST /auth/signup — create new user
authRouter.post('/signup', async (req, res) => {
  const { email, password } = req.body;
  try {
    // 1. Check if email already exists
    const existing = await pool.query(
      'SELECT * FROM users WHERE email = $1', [email]
    );
    if (existing.rows.length > 0) {
      req.flash('error', 'Email already registered');
      return res.redirect('/auth/signup');
    }

    // 2. Hash the password
    const hash = await bcrypt.hash(password, 10);

    // 3. Save to database
    await pool.query(
      'INSERT INTO users (email, password) VALUES ($1, $2)',
      [email, hash]
    );

    req.flash('success', 'Account created! Please log in.');
    res.redirect('/auth/login');

  } catch (err) {
    console.error('❌ Signup error:', err.message);
    res.status(500).send('Internal Server Error');
  }
});

// GET /auth/login — show login form
authRouter.get('/login', (req, res) => {
  res.render('auth/login');
});

// POST /auth/login — passport handles verification
authRouter.post('/login', passport.authenticate('local', {
  successRedirect: '/dashboard',
  failureRedirect: '/auth/login',
  failureFlash:    true             // sends failure message to req.flash('error')
}));

// GET /auth/logout — destroy session
authRouter.get('/logout', (req, res, next) => {
  req.logout((err) => {             // newer passport versions require a callback here
    if (err) return next(err);
    req.flash('success', 'Logged out successfully');
    res.redirect('/auth/login');
  });
});

export default authRouter;