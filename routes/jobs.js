// routes/jobs.js
import express    from 'express';
import pool       from '../config/db.js';
import isLoggedIn from '../middleware/isLoggedIn.js';  // ← add this

const router = express.Router();

// GET /jobs — all listings
router.get('/', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM jobs ORDER BY created_at DESC');
    res.render('jobs/index', { jobs: result.rows });
  } catch (err) {
    console.error('❌ Error fetching jobs:', err.message);
    res.status(500).send('Internal Server Error');
  }
});

// GET /jobs/new — show form  ← must be ABOVE /:id or Express reads "new" as an id
router.get('/new', isLoggedIn, (req, res) => {
  res.render('jobs/new');
});

// GET /jobs/:id — single job detail
router.get('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query('SELECT * FROM jobs WHERE id = $1', [id]);
    if (!result.rows[0]) return res.status(404).send('Job not found');
    res.render('jobs/detail', { job: result.rows[0] });
  } catch (err) {
    console.error('❌ Error fetching job:', err.message);
    res.status(500).send('Internal Server Error');
  }
});

// POST /jobs — create new job
router.post('/', isLoggedIn, async (req, res) => {
  const { title, description, company, location } = req.body;
  try {
    await pool.query(
      'INSERT INTO jobs (title, description, company, location, user_id) VALUES ($1, $2, $3, $4, $5)',
      [title, description, company, location, req.user.id]  // ← saves who posted it
    );
    req.flash('success', 'Job posted successfully!');
    res.redirect('/jobs');
  } catch (err) {
    console.error('❌ Error creating job:', err.message);
    res.status(500).send('Internal Server Error');
  }
});

// POST /jobs/:id/apply — user applies to a job  ← NEW
router.post('/:id/apply', isLoggedIn, async (req, res) => {
  const job_id  = req.params.id;
  const user_id = req.user.id;
  try {
    // prevent duplicate applications
    const existing = await pool.query(
      'SELECT * FROM applications WHERE user_id = $1 AND job_id = $2',
      [user_id, job_id]
    );

    if (existing.rows.length > 0) {
      req.flash('error', 'You have already applied to this job');
      return res.redirect(`/jobs/${job_id}`);
    }

    await pool.query(
      'INSERT INTO applications (user_id, job_id) VALUES ($1, $2)',
      [user_id, job_id]
    );

    req.flash('success', 'Application submitted!');
    res.redirect('/dashboard');

  } catch (err) {
    console.error('❌ Apply error:', err.message);
    res.status(500).send('Internal Server Error');
  }
});

// PUT /jobs/:id — update a job
router.put('/:id', isLoggedIn, async (req, res) => {
  const { id } = req.params;
  const { title, description, status } = req.body;
  try {
    await pool.query(
      'UPDATE jobs SET title=$1, description=$2, status=$3 WHERE id=$4',
      [title, description, status, id]
    );
    res.json({ success: true });
  } catch (err) {
    console.error('❌ Error updating job:', err.message);
    res.status(500).send('Internal Server Error');
  }
});

// DELETE /jobs/:id — delete a job
router.delete('/:id', isLoggedIn, async (req, res) => {
  const { id } = req.params;
  try {
    await pool.query('DELETE FROM jobs WHERE id = $1', [id]);
    req.flash('success', 'Job deleted');
    res.json({ success: true });
  } catch (err) {
    console.error('❌ Error deleting job:', err.message);
    res.status(500).send('Internal Server Error');
  }
});

export default router;