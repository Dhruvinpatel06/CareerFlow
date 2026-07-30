const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const dbPath = process.env.VERCEL 
  ? path.join('/tmp', 'database.sqlite') 
  : path.join(__dirname, 'database.sqlite');
const dbExists = fs.existsSync(dbPath);

const db = new sqlite3.Database(dbPath);

// Helper to run query with promise
const run = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function(err) {
      if (err) reject(err);
      else resolve({ id: this.lastID, changes: this.changes });
    });
  });
};

// Helper to get single row
const get = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
};

// Helper to get multiple rows
const all = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
};

// Initialize database schema and mock data
const initDb = async () => {
  // Enable foreign keys
  await run('PRAGMA foreign_keys = ON');

  // Create Employers Table
  await run(`
    CREATE TABLE IF NOT EXISTS employers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      company_name TEXT NOT NULL,
      website TEXT,
      bio TEXT,
      logo_url TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Create Candidates Table
  await run(`
    CREATE TABLE IF NOT EXISTS candidates (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      phone TEXT,
      bio TEXT,
      title TEXT,
      skills TEXT,
      github_url TEXT,
      linkedin_url TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Create Job Listings Table
  await run(`
    CREATE TABLE IF NOT EXISTS job_listings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      employer_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      requirements TEXT,
      benefits TEXT,
      location TEXT NOT NULL,
      type TEXT NOT NULL,
      salary_range TEXT,
      experience_level TEXT,
      category TEXT NOT NULL,
      status TEXT DEFAULT 'Open',
      views_count INTEGER DEFAULT 0,
      applications_count INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(employer_id) REFERENCES employers(id) ON DELETE CASCADE
    )
  `);

  // Create Resumes Table
  await run(`
    CREATE TABLE IF NOT EXISTS resumes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      candidate_id INTEGER NOT NULL,
      file_name TEXT NOT NULL,
      file_url TEXT NOT NULL,
      uploaded_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(candidate_id) REFERENCES candidates(id) ON DELETE CASCADE
    )
  `);

  // Create Job Applications Table
  await run(`
    CREATE TABLE IF NOT EXISTS job_applications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      job_id INTEGER NOT NULL,
      candidate_id INTEGER NOT NULL,
      resume_id INTEGER NOT NULL,
      status TEXT DEFAULT 'Pending',
      cover_letter TEXT,
      applied_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(job_id) REFERENCES job_listings(id) ON DELETE CASCADE,
      FOREIGN KEY(candidate_id) REFERENCES candidates(id) ON DELETE CASCADE,
      FOREIGN KEY(resume_id) REFERENCES resumes(id) ON DELETE CASCADE
    )
  `);

  // Create Notifications Table
  await run(`
    CREATE TABLE IF NOT EXISTS notifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      employer_id INTEGER,
      candidate_id INTEGER,
      message TEXT NOT NULL,
      is_read INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(employer_id) REFERENCES employers(id) ON DELETE CASCADE,
      FOREIGN KEY(candidate_id) REFERENCES candidates(id) ON DELETE CASCADE
    )
  `);

  // Seed data if database is fresh
  const employerCheck = await get('SELECT COUNT(*) as count FROM employers');
  if (employerCheck.count === 0) {
    console.log('Seeding database with mock data...');

    // Seed Employers (password is "password" for simplicity)
    await run(`
      INSERT INTO employers (name, email, password, company_name, website, bio, logo_url)
      VALUES 
      ('Rajesh Patel', 'demis@deepmind.com', 'password', 'Google DeepMind', 'https://deepmind.google', 'Researching artificial general intelligence safely.', 'https://images.unsplash.com/photo-1549719386-74dfcbf7dbed?w=100&auto=format&fit=crop&q=60'),
      ('Aditya Birla', 'elon@tesla.com', 'password', 'Tesla Inc.', 'https://tesla.com', 'Accelerating the world''s transition to sustainable energy.', 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=100&auto=format&fit=crop&q=60'),
      ('Priya Nair', 'jane@designco.com', 'password', 'Creative Design Studio', 'https://creative-design.com', 'Crafting beautiful brand experiences and digital interfaces.', 'https://images.unsplash.com/photo-1572044162444-ad60f128bde3?w=100&auto=format&fit=crop&q=60'),
      ('Vijay Malhotra', 'john@acme.com', 'password', 'Acme Corp', 'https://acme.org', 'The leader in standard manufacturing since 1950.', 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=100&auto=format&fit=crop&q=60')
    `);

    // Seed Candidates
    await run(`
      INSERT INTO candidates (name, email, password, phone, bio, title, skills, github_url, linkedin_url)
      VALUES
      ('Aarav Sharma', 'alice@gmail.com', 'password', '+91-98765-43210', 'Full Stack Developer with 3+ years experience building React/Node applications.', 'Software Engineer', 'React, Node.js, Express, SQLite, JavaScript, HTML, CSS', 'github.com/aaravsharma', 'linkedin.com/in/aaravsharma'),
      ('Ishaan Verma', 'bob@gmail.com', 'password', '+91-87654-32109', 'UI/UX Designer who loves creating responsive, user-centered web applications.', 'Product Designer', 'Figma, Sketch, UI/UX Design, CSS, HTML, Wireframing', 'github.com/ishaanverma', 'linkedin.com/in/ishaanverma'),
      ('Ananya Iyer', 'charlie@gmail.com', 'password', '+91-76543-21098', 'Data Scientist specializing in Machine Learning and Python-based modeling.', 'Data Scientist', 'Python, Pandas, Scikit-Learn, SQL, Data Visualization', 'github.com/ananyaiyer', 'linkedin.com/in/ananyaiyer')
    `);

    // Seed Jobs
    await run(`
      INSERT INTO job_listings (employer_id, title, description, requirements, benefits, location, type, salary_range, experience_level, category)
      VALUES
      (1, 'Senior Research Engineer (AI)', 'We are seeking a Senior Research Engineer to join our team in developing state-of-the-art AGI. You will collaborate with researchers to design, implement, and run massive-scale neural network training pipelines.', '• PhD or MS in Computer Science, Machine Learning, or related field\n• Strong Python skills and experience with JAX/PyTorch\n• Publications in top-tier ML venues (NeurIPS, ICML, ICLR) is a plus', '• Competitive salary and equity packages\n• Health, dental, and vision insurance\n• 401(k) matching and generous PTO\n• Free gourmet meals daily', 'Bengaluru, KA (Hybrid)', 'Full-time', '₹35,00,000 - ₹50,00,000', 'Senior', 'Engineering'),
      (2, 'Autopilot software engineer', 'Join the team building safety-critical software running on millions of Tesla vehicles. You will be responsible for creating robust real-time algorithms for computer vision and sensor fusion.', '• Excellent C++ programming skills\n• Solid understanding of linear algebra and multi-view geometry\n• Experience with embedded systems and RTOS is highly preferred', '• Competitive base salary and Tesla stock options\n• Relocation assistance\n• On-site gym, cafeteria, and vehicle discounts\n• Comprehensive health plans', 'Mumbai, MH (On-site)', 'Full-time', '₹25,00,000 - ₹45,00,000', 'Mid', 'Engineering'),
      (3, 'Lead Product Designer', 'Creative Design Studio is looking for a Lead Product Designer to guide our client projects from concept to pixel-perfect delivery. You will lead workshops, build interactive prototypes, and establish design systems.', '• 5+ years of design experience with a strong portfolio\n• Mastery of Figma, auto-layout, and components\n• Excellent client presentation and communication skills\n• Understanding of HTML/CSS is a big plus', '• Creative and flexible work environment\n• Modern work station budget\n• Annual design conference travel allowance\n• Health benefits and wellness stipend', 'Remote (India)', 'Full-time', '₹18,00,000 - ₹28,00,000', 'Senior', 'Design'),
      (4, 'Marketing & Content Manager', 'We need a creative, data-driven marketer to manage our social media channels, create engaging blog content, and run email newsletters. You will track campaign metrics and optimize for engagement.', '• 2+ years of experience in digital marketing or copy writing\n• Proficiency with Canva, Mailchimp, and Google Analytics\n• Excellent written communication and storytelling skills', '• Flexible working hours\n• Professional training budget\n• Paid holidays and health allowance', 'New Delhi, DL (Hybrid)', 'Part-time', '₹6,00,000 - ₹9,00,000', 'Entry', 'Marketing'),
      (1, 'Backend Web Developer', 'Help build our internal platforms that connect research computing clusters. You will implement performant microservices and manage large data stores.', '• Strong experience with Node.js, Express, or Go\n• Experience writing optimized SQL queries (PostgreSQL/SQLite)\n• Experience with Docker and Kubernetes is a plus', '• Competitive salary\n• Health/Dental/Vision plans\n• Generous education budget\n• Office games room and gym access', 'Pune, MH (Hybrid)', 'Contract', '₹12,00,000 - ₹18,00,000', 'Mid', 'Engineering')
    `);

    // Seed Resumes
    await run(`
      INSERT INTO resumes (candidate_id, file_name, file_url)
      VALUES
      (1, 'Aarav_Sharma_Resume.pdf', '/uploads/aarav_resume.pdf'),
      (2, 'Ishaan_Verma_Portfolio_Resume.pdf', '/uploads/ishaan_resume.pdf'),
      (3, 'Ananya_Iyer_Data_Science.pdf', '/uploads/ananya_resume.pdf')
    `);

    // Seed Job Applications
    await run(`
      INSERT INTO job_applications (job_id, candidate_id, resume_id, status, cover_letter)
      VALUES
      (1, 1, 1, 'Reviewing', 'Dear Google DeepMind Team, I have been following your research on AlphaGo and AlphaFold and am extremely excited to apply for the Senior Research Engineer position. I bring 3 years of experience in high performance backend engineering and python training pipelines.'),
      (3, 2, 2, 'Pending', 'Hi Priya, I would love to join Creative Design Studio as a Lead Product Designer. I have been designing web apps for the past 5 years and love establishing design systems.'),
      (2, 1, 1, 'Interviewing', 'Tesla autopilot software engineering team: I am a software engineer with strong capabilities in C++ and Python. I look forward to interviewing for this position.'),
      (1, 3, 3, 'Rejected', 'Applying for the AI role. I have extensive experience in Python and data visualization.')
    `);

    // Seed Notifications
    await run(`
      INSERT INTO notifications (employer_id, candidate_id, message)
      VALUES
      (1, NULL, 'Aarav Sharma has applied for the Senior Research Engineer (AI) position.'),
      (3, NULL, 'Ishaan Verma has applied for the Lead Product Designer position.'),
      (2, NULL, 'Aarav Sharma has applied for the Autopilot software engineer position.'),
      (NULL, 1, 'Your application for Autopilot software engineer has been updated to Interviewing.')
    `);

    // Update counts
    await run(`
      UPDATE job_listings 
      SET applications_count = (SELECT COUNT(*) FROM job_applications WHERE job_id = job_listings.id)
    `);
    
    console.log('Database seeded successfully.');
  }
};

module.exports = {
  db,
  run,
  get,
  all,
  initDb
};
