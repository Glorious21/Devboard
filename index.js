// ── 1. IMPORTS ───────────────────────────────────────────
import express        from 'express';
import path           from 'path';
import { fileURLToPath } from 'url';
import dotenv         from 'dotenv';
import session        from 'express-session';
import flash          from 'connect-flash';
import passport       from 'passport';
import methodOverride from 'method-override';
import pool           from './config/db.js';        // ← add this

import configurePassport from './config/passport.js';
import jobsRouter        from './routes/jobs.js';
import authRouter        from './routes/auth.js';
import userRoutes        from './routes/users.js';
import isLoggedIn        from './middleware/isLoggedIn.js';

// ── 2. CONFIG ────────────────────────────────────────────
dotenv.config();
configurePassport(passport);

const __filename = fileURLToPath(import.meta.url);
const __dirname  = path.dirname(__filename);

// ── 3. CREATE APP ────────────────────────────────────────
const app = express();

// ── 4. BODY + STATIC MIDDLEWARE ──────────────────────────
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
app.use(methodOverride('_method'));

// ── 5. SESSION + AUTH MIDDLEWARE ─────────────────────────
app.use(session({
  secret:            process.env.SESSION_SECRET,
  resave:            false,
  saveUninitialized: false,
}));
app.use(flash());
app.use(passport.initialize());
app.use(passport.session());

// ── 6. GLOBAL TEMPLATE VARIABLES ─────────────────────────
app.use((req, res, next) => {
  res.locals.success = req.flash('success');
  res.locals.error   = req.flash('error');
  res.locals.user    = req.user || null;
  next();
});

// ── 7. VIEW ENGINE ───────────────────────────────────────
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// ── 8. ROUTES ────────────────────────────────────────────
app.get('/', (req, res) => res.redirect('/jobs'));

app.use('/jobs',  jobsRouter);
app.use('/auth',  authRouter);
app.use('/users', userRoutes);

// ── 9. PROTECTED ROUTES ──────────────────────────────────
app.get('/dashboard', isLoggedIn, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        jobs.title,
        jobs.company,
        jobs.location,
        applications.status,
        applications.created_at
      FROM applications
      INNER JOIN jobs ON applications.job_id = jobs.id
      WHERE applications.user_id = $1
      ORDER BY applications.created_at DESC
    `, [req.user.id]);

    res.render('dashboard', {           // ← was 'res.render('d  d', ...)' typo fixed
      user:         req.user,
      applications: result.rows
    });
  } catch (err) {
    console.error('❌ Dashboard error:', err.message);
    res.status(500).send('Internal Server Error');
  }
});

// ── 10. START SERVER ──────────────────────────────────────
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running → http://localhost:${PORT}`);
});