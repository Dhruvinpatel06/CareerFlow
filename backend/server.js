const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { db, run, get, all, initDb } = require('./db');

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS and JSON parsing
app.use(cors());
app.use(express.json());

// Ensure uploads folder exists
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Serve uploaded files statically
app.use('/uploads', express.static(uploadsDir));

// Multer configuration for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + '-' + file.originalname);
  }
});

const upload = multer({
  storage: storage,
  fileFilter: (req, file, cb) => {
    const filetypes = /pdf|doc|docx|rtf|txt/;
    const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
    if (extname) {
      return cb(null, true);
    }
    cb(new Error('Only document files (PDF, DOC, DOCX, RTF, TXT) are allowed!'));
  },
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
});

// Initialize database when server starts
const dbInitPromise = initDb()
  .then(() => console.log('Database initialized.'))
  .catch((err) => console.error('Database initialization failed:', err));

// Middleware to ensure DB is initialized before executing routes
app.use(async (req, res, next) => {
  try {
    await dbInitPromise;
  } catch (err) {
    console.error('DB init middleware error:', err);
  }
  next();
});

// ==========================================
// AUTHENTICATION ENDPOINTS
// ==========================================

// Register Employer
app.post('/api/auth/register-employer', async (req, res) => {
  const { name, email, password, companyName, website, bio, logoUrl } = req.body;
  
  if (!name || !email || !password || !companyName) {
    return res.status(400).json({ error: 'Please provide name, email, password and company name.' });
  }

  try {
    const defaultLogo = logoUrl || `https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=100&auto=format&fit=crop&q=60`;
    const result = await run(
      `INSERT INTO employers (name, email, password, company_name, website, bio, logo_url)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [name, email, password, companyName, website || '', bio || '', defaultLogo]
    );
    const employer = await get('SELECT id, name, email, company_name, website, bio, logo_url, created_at FROM employers WHERE id = ?', [result.id]);
    res.status(201).json({ role: 'employer', user: employer });
  } catch (err) {
    if (err.message.includes('UNIQUE constraint failed')) {
      return res.status(400).json({ error: 'Email already registered.' });
    }
    res.status(500).json({ error: err.message });
  }
});

// Register Candidate
app.post('/api/auth/register-candidate', async (req, res) => {
  const { name, email, password, phone, bio, title, skills, githubUrl, linkedinUrl } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Please provide name, email and password.' });
  }

  try {
    const result = await run(
      `INSERT INTO candidates (name, email, password, phone, bio, title, skills, github_url, linkedin_url)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [name, email, password, phone || '', bio || '', title || '', skills || '', githubUrl || '', linkedinUrl || '']
    );
    const candidate = await get('SELECT id, name, email, phone, bio, title, skills, github_url, linkedin_url, created_at FROM candidates WHERE id = ?', [result.id]);
    res.status(201).json({ role: 'candidate', user: candidate });
  } catch (err) {
    if (err.message.includes('UNIQUE constraint failed')) {
      return res.status(400).json({ error: 'Email already registered.' });
    }
    res.status(500).json({ error: err.message });
  }
});

// Login (Simple email/password match for demo)
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Please provide email and password.' });
  }

  try {
    // Check in candidates first
    let user = await get('SELECT * FROM candidates WHERE email = ? AND password = ?', [email, password]);
    if (user) {
      delete user.password;
      return res.json({ role: 'candidate', user });
    }

    // Check in employers
    user = await get('SELECT * FROM employers WHERE email = ? AND password = ?', [email, password]);
    if (user) {
      delete user.password;
      return res.json({ role: 'employer', user });
    }

    // Check for admin user
    if (email === 'admin@jobboard.com' && password === 'admin123') {
      return res.json({
        role: 'admin',
        user: { id: 0, name: 'System Administrator', email: 'admin@jobboard.com' }
      });
    }

    return res.status(401).json({ error: 'Invalid email or password.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// ==========================================
// JOB LISTINGS ENDPOINTS
// ==========================================

// Get all jobs with filters
app.get('/api/jobs', async (req, res) => {
  const { search, location, type, experienceLevel, category, status } = req.query;

  let query = `
    SELECT j.*, e.company_name, e.logo_url, e.name as contact_name
    FROM job_listings j
    JOIN employers e ON j.employer_id = e.id
    WHERE 1=1
  `;
  const params = [];

  if (search) {
    query += ` AND (j.title LIKE ? OR j.description LIKE ? OR j.requirements LIKE ? OR e.company_name LIKE ?)`;
    const searchVal = `%${search}%`;
    params.push(searchVal, searchVal, searchVal, searchVal);
  }

  if (location) {
    query += ` AND j.location LIKE ?`;
    params.push(`%${location}%`);
  }

  if (type && type !== 'All') {
    query += ` AND j.type = ?`;
    params.push(type);
  }

  if (experienceLevel && experienceLevel !== 'All') {
    query += ` AND j.experience_level = ?`;
    params.push(experienceLevel);
  }

  if (category && category !== 'All') {
    query += ` AND j.category = ?`;
    params.push(category);
  }

  if (status) {
    query += ` AND j.status = ?`;
    params.push(status);
  } else {
    query += ` AND j.status = 'Open'`; // default to open jobs only
  }

  query += ` ORDER BY j.created_at DESC`;

  try {
    const jobs = await all(query, params);
    res.json(jobs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get a single job (with employer details) and increment views
app.get('/api/jobs/:id', async (req, res) => {
  const { id } = req.params;
  try {
    // Increment view count
    await run('UPDATE job_listings SET views_count = views_count + 1 WHERE id = ?', [id]);

    const job = await get(`
      SELECT j.*, e.company_name, e.logo_url, e.website, e.bio as employer_bio, e.email as employer_email
      FROM job_listings j
      JOIN employers e ON j.employer_id = e.id
      WHERE j.id = ?
    `, [id]);

    if (!job) {
      return res.status(404).json({ error: 'Job listing not found.' });
    }

    res.json(job);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Post a new job
app.post('/api/jobs', async (req, res) => {
  const { employerId, title, description, requirements, benefits, location, type, salaryRange, experienceLevel, category } = req.body;

  if (!employerId || !title || !description || !location || !type || !category) {
    return res.status(400).json({ error: 'Please provide employerId, title, description, location, type and category.' });
  }

  try {
    const result = await run(
      `INSERT INTO job_listings (employer_id, title, description, requirements, benefits, location, type, salary_range, experience_level, category, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Open')`,
      [employerId, title, description, requirements || '', benefits || '', location, type, salaryRange || '', experienceLevel || '', category]
    );

    const newJob = await get('SELECT * FROM job_listings WHERE id = ?', [result.id]);
    res.status(201).json(newJob);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update a job
app.put('/api/jobs/:id', async (req, res) => {
  const { id } = req.params;
  const { title, description, requirements, benefits, location, type, salaryRange, experienceLevel, category, status } = req.body;

  try {
    const jobCheck = await get('SELECT * FROM job_listings WHERE id = ?', [id]);
    if (!jobCheck) {
      return res.status(404).json({ error: 'Job listing not found.' });
    }

    await run(
      `UPDATE job_listings
       SET title = ?, description = ?, requirements = ?, benefits = ?, location = ?, type = ?, salary_range = ?, experience_level = ?, category = ?, status = ?
       WHERE id = ?`,
      [title || jobCheck.title, description || jobCheck.description, requirements || jobCheck.requirements, benefits || jobCheck.benefits, location || jobCheck.location, type || jobCheck.type, salaryRange || jobCheck.salary_range, experienceLevel || jobCheck.experience_level, category || jobCheck.category, status || jobCheck.status, id]
    );

    const updatedJob = await get('SELECT * FROM job_listings WHERE id = ?', [id]);
    res.json(updatedJob);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete a job
app.delete('/api/jobs/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const job = await get('SELECT * FROM job_listings WHERE id = ?', [id]);
    if (!job) {
      return res.status(404).json({ error: 'Job listing not found.' });
    }

    await run('DELETE FROM job_listings WHERE id = ?', [id]);
    res.json({ message: 'Job listing deleted successfully.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get all jobs posted by employer
app.get('/api/jobs/employer/:employerId', async (req, res) => {
  const { employerId } = req.params;
  try {
    const jobs = await all('SELECT * FROM job_listings WHERE employer_id = ? ORDER BY created_at DESC', [employerId]);
    res.json(jobs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// ==========================================
// RESUME UPLOADS ENDPOINTS
// ==========================================

// Upload Resume
app.post('/api/resumes/upload', upload.single('resume'), async (req, res) => {
  const { candidateId } = req.body;

  if (!candidateId) {
    return res.status(400).json({ error: 'candidateId is required.' });
  }

  if (!req.file) {
    return res.status(400).json({ error: 'Please upload a resume file.' });
  }

  try {
    // Save resume record in DB
    const relativeUrl = `/uploads/${req.file.filename}`;
    const result = await run(
      `INSERT INTO resumes (candidate_id, file_name, file_url) VALUES (?, ?, ?)`,
      [candidateId, req.file.originalname, relativeUrl]
    );

    const newResume = await get('SELECT * FROM resumes WHERE id = ?', [result.id]);
    res.status(201).json(newResume);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get Candidate Resumes
app.get('/api/resumes/candidate/:candidateId', async (req, res) => {
  const { candidateId } = req.params;
  try {
    const resumes = await all('SELECT * FROM resumes WHERE candidate_id = ? ORDER BY uploaded_at DESC', [candidateId]);
    res.json(resumes);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// ==========================================
// JOB APPLICATIONS ENDPOINTS
// ==========================================

// Apply for Job
app.post('/api/applications', async (req, res) => {
  const { jobId, candidateId, resumeId, coverLetter } = req.body;

  if (!jobId || !candidateId || !resumeId) {
    return res.status(400).json({ error: 'Please provide jobId, candidateId and resumeId.' });
  }

  try {
    // Check if already applied
    const existing = await get(
      'SELECT id FROM job_applications WHERE job_id = ? AND candidate_id = ?',
      [jobId, candidateId]
    );

    if (existing) {
      return res.status(400).json({ error: 'You have already applied for this job.' });
    }

    // Insert application
    const result = await run(
      `INSERT INTO job_applications (job_id, candidate_id, resume_id, status, cover_letter)
       VALUES (?, ?, ?, 'Pending', ?)`,
      [jobId, candidateId, resumeId, coverLetter || '']
    );

    // Increment applications count on job
    await run('UPDATE job_listings SET applications_count = applications_count + 1 WHERE id = ?', [jobId]);

    // Get employer id to create notification
    const job = await get('SELECT title, employer_id FROM job_listings WHERE id = ?', [jobId]);
    const candidate = await get('SELECT name FROM candidates WHERE id = ?', [candidateId]);

    // Create Notification for Employer
    if (job && candidate) {
      const msg = `${candidate.name} has applied for "${job.title}".`;
      await run(
        `INSERT INTO notifications (employer_id, message) VALUES (?, ?)`,
        [job.employer_id, msg]
      );
    }

    const newApp = await get('SELECT * FROM job_applications WHERE id = ?', [result.id]);
    res.status(201).json(newApp);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get Candidate's Applications
app.get('/api/applications/candidate/:candidateId', async (req, res) => {
  const { candidateId } = req.params;
  try {
    const apps = await all(`
      SELECT ja.*, jl.title as job_title, jl.location as job_location, jl.type as job_type, jl.category as job_category, e.company_name, e.logo_url
      FROM job_applications ja
      JOIN job_listings jl ON ja.job_id = jl.id
      JOIN employers e ON jl.employer_id = e.id
      WHERE ja.candidate_id = ?
      ORDER BY ja.applied_at DESC
    `, [candidateId]);
    res.json(apps);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get Employer's Received Applications (for all jobs they posted)
app.get('/api/applications/employer/:employerId', async (req, res) => {
  const { employerId } = req.params;
  try {
    const apps = await all(`
      SELECT ja.*, jl.title as job_title, jl.category as job_category, c.name as candidate_name, c.email as candidate_email, c.phone as candidate_phone, c.skills as candidate_skills, r.file_name as resume_name, r.file_url as resume_url
      FROM job_applications ja
      JOIN job_listings jl ON ja.job_id = jl.id
      JOIN candidates c ON ja.candidate_id = c.id
      JOIN resumes r ON ja.resume_id = r.id
      WHERE jl.employer_id = ?
      ORDER BY ja.applied_at DESC
    `, [employerId]);
    res.json(apps);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get Applications for specific Job
app.get('/api/applications/job/:jobId', async (req, res) => {
  const { jobId } = req.params;
  try {
    const apps = await all(`
      SELECT ja.*, c.name as candidate_name, c.email as candidate_email, c.skills as candidate_skills, r.file_name as resume_name, r.file_url as resume_url
      FROM job_applications ja
      JOIN candidates c ON ja.candidate_id = c.id
      JOIN resumes r ON ja.resume_id = r.id
      WHERE ja.job_id = ?
      ORDER BY ja.applied_at DESC
    `, [jobId]);
    res.json(apps);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update Application Status
app.put('/api/applications/:id/status', async (req, res) => {
  const { id } = req.params;
  const { status } = req.body; // Pending, Reviewing, Interviewing, Accepted, Rejected

  if (!status) {
    return res.status(400).json({ error: 'Status is required.' });
  }

  try {
    const app = await get(`
      SELECT ja.*, jl.title as job_title, jl.employer_id, e.company_name
      FROM job_applications ja
      JOIN job_listings jl ON ja.job_id = jl.id
      JOIN employers e ON jl.employer_id = e.id
      WHERE ja.id = ?
    `, [id]);

    if (!app) {
      return res.status(404).json({ error: 'Application not found.' });
    }

    await run(
      'UPDATE job_applications SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [status, id]
    );

    // Create Notification for Candidate
    const msg = `Your application for "${app.job_title}" at ${app.company_name} has been updated to: ${status}.`;
    await run(
      `INSERT INTO notifications (candidate_id, message) VALUES (?, ?)`,
      [app.candidate_id, msg]
    );

    const updatedApp = await get('SELECT * FROM job_applications WHERE id = ?', [id]);
    res.json(updatedApp);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// ==========================================
// NOTIFICATIONS ENDPOINTS
// ==========================================

// Get Notifications
app.get('/api/notifications/:role/:id', async (req, res) => {
  const { role, id } = req.params;
  
  if (role === 'admin') {
    return res.json([]);
  }

  let query = 'SELECT * FROM notifications WHERE ';
  
  if (role === 'employer') {
    query += 'employer_id = ?';
  } else if (role === 'candidate') {
    query += 'candidate_id = ?';
  } else {
    return res.status(400).json({ error: 'Invalid role.' });
  }

  query += ' ORDER BY created_at DESC';

  try {
    const list = await all(query, [id]);
    res.json(list);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Mark Notification as Read
app.put('/api/notifications/:id/read', async (req, res) => {
  const { id } = req.params;
  try {
    await run('UPDATE notifications SET is_read = 1 WHERE id = ?', [id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// ==========================================
// REPORTS & ADMINISTRATIVE FEATURES
// ==========================================

// Statistics
app.get('/api/reports/statistics', async (req, res) => {
  try {
    const totalJobs = await get("SELECT COUNT(*) as count FROM job_listings");
    const activeJobs = await get("SELECT COUNT(*) as count FROM job_listings WHERE status = 'Open'");
    const totalCandidates = await get("SELECT COUNT(*) as count FROM candidates");
    const totalEmployers = await get("SELECT COUNT(*) as count FROM employers");
    const totalApplications = await get("SELECT COUNT(*) as count FROM job_applications");

    const statusCounts = await all(`
      SELECT status, COUNT(*) as count 
      FROM job_applications 
      GROUP BY status
    `);

    const categoryCounts = await all(`
      SELECT category, COUNT(*) as count 
      FROM job_listings 
      GROUP BY category
    `);

    const typeCounts = await all(`
      SELECT type, COUNT(*) as count 
      FROM job_listings 
      GROUP BY type
    `);

    const recentApplications = await all(`
      SELECT ja.applied_at, ja.status, c.name as candidate_name, jl.title as job_title, e.company_name
      FROM job_applications ja
      JOIN candidates c ON ja.candidate_id = c.id
      JOIN job_listings jl ON ja.job_id = jl.id
      JOIN employers e ON jl.employer_id = e.id
      ORDER BY ja.applied_at DESC
      LIMIT 5
    `);

    res.json({
      summary: {
        totalJobs: totalJobs.count,
        activeJobs: activeJobs.count,
        totalCandidates: totalCandidates.count,
        totalEmployers: totalEmployers.count,
        totalApplications: totalApplications.count,
      },
      statusDistribution: statusCounts,
      categoryDistribution: categoryCounts,
      typeDistribution: typeCounts,
      recentApplications
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Admin User Management - List Users
app.get('/api/admin/users', async (req, res) => {
  try {
    const candidates = await all('SELECT id, name, email, title, created_at FROM candidates ORDER BY created_at DESC');
    const employers = await all('SELECT id, name, email, company_name, created_at FROM employers ORDER BY created_at DESC');
    res.json({ candidates, employers });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Admin Delete Candidate
app.delete('/api/admin/candidate/:id', async (req, res) => {
  const { id } = req.params;
  try {
    await run('DELETE FROM candidates WHERE id = ?', [id]);
    res.json({ message: 'Candidate and all associated data deleted.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Admin Delete Employer
app.delete('/api/admin/employer/:id', async (req, res) => {
  const { id } = req.params;
  try {
    await run('DELETE FROM employers WHERE id = ?', [id]);
    res.json({ message: 'Employer and all associated data deleted.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// Start server if run directly
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
}

module.exports = app;
