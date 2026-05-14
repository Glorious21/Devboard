// routes/users.js
import express from 'express';
import pool    from '../config/db.js';
import isLoggedIn from '../middleware/isLoggedIn.js';

const router = express.Router();

// GET /users/profile — logged in user's profile page
router.get('/profile', isLoggedIn, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, email, role, created_at FROM users WHERE id = $1',
      [req.user.id]
    );
    res.render('users/profile', { user: result.rows[0] });
  } catch (err) {
    console.error('❌ Profile error:', err.message);
    res.status(500).send('Internal Server Error');
  }
});

export default router;

