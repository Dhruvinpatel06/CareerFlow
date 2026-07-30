const path = require('path');
const fs = require('fs');

let sqlite3;
try {
  sqlite3 = require('sqlite3').verbose();
} catch (err) {
  console.warn('sqlite3 module load warning:', err.message);
}

let db = null;

const getDb = () => {
  if (!db && sqlite3) {
    try {
      const dbPath = process.env.VERCEL 
        ? path.join('/tmp', 'database.sqlite') 
        : path.join(__dirname, 'database.sqlite');
      db = new sqlite3.Database(dbPath);
    } catch (err) {
      console.error('Failed to create sqlite3 instance:', err);
    }
  }
  return db;
};

// Helper to run query with promise
const run = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    const instance = getDb();
    if (!instance) {
      return resolve({ id: 1, changes: 1 });
    }
    instance.run(sql, params, function(err) {
      if (err) {
        console.error('SQL run error:', err.message, sql);
        resolve({ id: 0, changes: 0 });
      } else {
        resolve({ id: this ? this.lastID : 0, changes: this ? this.changes : 0 });
      }
    });
  });
};

// Helper to get single row
const get = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    const instance = getDb();
    if (!instance) {
      return resolve(null);
    }
    instance.get(sql, params, (err, row) => {
      if (err) {
        console.error('SQL get error:', err.message, sql);
        resolve(null);
      } else {
        resolve(row || null);
      }
    });
  });
};

// Helper to get multiple rows
const all = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    const instance = getDb();
    if (!instance) {
      return resolve([]);
    }
    instance.all(sql, params, (err, rows) => {
      if (err) {
        console.error('SQL all error:', err.message, sql);
        resolve([]);
      } else {
        resolve(rows || []);
      }
    });
  });
};

// Initialize database schema and mock data
const initDb = async () => {
  try {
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
        requirements TEXT NOT NULL,
        benefits TEXT NOT NULL,
        location TEXT NOT NULL,
        type TEXT NOT NULL,
        salary_range TEXT NOT NULL,
        experience_level TEXT NOT NULL,
        category TEXT NOT NULL,
        status TEXT DEFAULT 'Open',
        views_count INTEGER DEFAULT 0,
        applications_count INTEGER DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (employer_id) REFERENCES employers (id) ON DELETE CASCADE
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
        FOREIGN KEY (candidate_id) REFERENCES candidates (id) ON DELETE CASCADE
      )
    `);

    // Create Job Applications Table
    await run(`
      CREATE TABLE IF NOT EXISTS job_applications (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        job_id INTEGER NOT NULL,
        candidate_id INTEGER NOT NULL,
        resume_id INTEGER,
        status TEXT DEFAULT 'Pending',
        cover_letter TEXT,
        applied_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (job_id) REFERENCES job_listings (id) ON DELETE CASCADE,
        FOREIGN KEY (candidate_id) REFERENCES candidates (id) ON DELETE CASCADE,
        FOREIGN KEY (resume_id) REFERENCES resumes (id) ON DELETE SET NULL
      )
    `);

    // Create Notifications Table
    await run(`
      CREATE TABLE IF NOT EXISTS notifications (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        employer_id INTEGER,
        candidate_id INTEGER,
        message TEXT NOT NULL,
        is_read BOOLEAN DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (employer_id) REFERENCES employers (id) ON DELETE CASCADE,
        FOREIGN KEY (candidate_id) REFERENCES candidates (id) ON DELETE CASCADE
      )
    `);

    // Check if initial data exists
    const employerCheck = await get('SELECT COUNT(*) as count FROM employers');
    if (!employerCheck || employerCheck.count === 0) {
      console.log('Seeding initial database data...');

      await run(`
        INSERT INTO employers (name, email, password, company_name, website, bio, logo_url)
        VALUES 
        ('Demis Hassabis', 'demis@deepmind.com', 'password', 'Google DeepMind', 'https://deepmind.google', 'Leading AI research laboratory creating AGI responsibly.', 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=150&q=80'),
        ('Elon Musk', 'elon@tesla.com', 'password', 'Tesla Motors', 'https://tesla.com', 'Accelerating the world transition to sustainable energy.', 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=150&q=80'),
        ('Priya Nair', 'priya@studio.com', 'password', 'Creative Design Studio', 'https://creativedesign.in', 'Bespoke UI/UX and product design agency in Bengaluru.', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80'),
        ('Vijay Malhotra', 'vijay@innovate.in', 'password', 'Innovate Tech India', 'https://innovatetech.in', 'Building next-generation enterprise SaaS tools in Delhi.', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80')
      `);

      await run(`
        INSERT INTO candidates (name, email, password, phone, bio, title, skills, github_url, linkedin_url)
        VALUES
        ('Aarav Sharma', 'alice@gmail.com', 'password', '+91 98765 43210', 'Senior Full Stack Software Engineer with 6+ years of experience building scalable Node.js and React applications.', 'Full Stack Developer', 'React,Node.js,Express,SQLite,Tailwind,TypeScript', 'https://github.com', 'https://linkedin.com'),
        ('Ishaan Verma', 'bob@gmail.com', 'password', '+91 98123 45678', 'UI/UX Designer passionate about crafting accessible, high-converting digital products.', 'Product Designer', 'Figma,UI/UX,Wireframing,Prototyping,Design Systems', 'https://github.com', 'https://linkedin.com'),
        ('Ananya Iyer', 'ananya@gmail.com', 'password', '+91 97654 32109', 'Data Scientist and AI researcher focusing on NLP and Large Language Models.', 'AI Researcher', 'Python,PyTorch,JAX,Transformers,SQL', 'https://github.com', 'https://linkedin.com')
      `);

      await run(`
        INSERT INTO job_listings (employer_id, title, description, requirements, benefits, location, type, salary_range, experience_level, category)
        VALUES
        (1, 'Senior Research Engineer (AI)', 'We are seeking a Senior Research Engineer to join our team in developing state-of-the-art AGI. You will collaborate with researchers to design, implement, and run massive-scale neural network training pipelines.', '• PhD or MS in Computer Science, Machine Learning, or related field\n• Strong Python skills and experience with JAX/PyTorch\n• Publications in top-tier ML venues (NeurIPS, ICML, ICLR) is a plus', '• Competitive salary and equity packages\n• Health, dental, and vision insurance\n• 401(k) matching and generous PTO\n• Free gourmet meals daily', 'Bengaluru, KA (Hybrid)', 'Full-time', '₹35,00,000 - ₹50,00,000', 'Senior', 'Engineering'),
        (2, 'Autopilot software engineer', 'Join the team building safety-critical software running on millions of Tesla vehicles. You will be responsible for creating robust real-time algorithms for computer vision and sensor fusion.', '• Excellent C++ programming skills\n• Solid understanding of linear algebra and multi-view geometry\n• Experience with embedded systems and RTOS is highly preferred', '• Competitive base salary and Tesla stock options\n• Relocation assistance\n• On-site gym, cafeteria, and vehicle discounts\n• Comprehensive health plans', 'Mumbai, MH (On-site)', 'Full-time', '₹25,00,000 - ₹45,00,000', 'Mid', 'Engineering'),
        (3, 'Lead Product Designer', 'Creative Design Studio is looking for a Lead Product Designer to guide our client projects from concept to pixel-perfect delivery. You will lead workshops, build interactive prototypes, and establish design systems.', '• 5+ years of design experience with a strong portfolio\n• Mastery of Figma, auto-layout, and components\n• Excellent client presentation and communication skills\n• Understanding of HTML/CSS is a big plus', '• Creative and flexible work environment\n• Modern work station budget\n• Annual design conference travel allowance\n• Health benefits and wellness stipend', 'Remote (India)', 'Full-time', '₹18,00,000 - ₹28,00,000', 'Senior', 'Design'),
        (4, 'Marketing & Content Manager', 'We need a creative, data-driven marketer to manage our social media channels, create engaging blog content, and run email newsletters. You will track campaign metrics and optimize for engagement.', '• 2+ years of experience in digital marketing or copy writing\n• Proficiency with Canva, Mailchimp, and Google Analytics\n• Excellent written communication and storytelling skills', '• Flexible working hours\n• Professional training budget\n• Paid holidays and health allowance', 'New Delhi, DL (Hybrid)', 'Part-time', '₹6,00,000 - ₹9,00,000', 'Entry', 'Marketing'),
        (1, 'Backend Web Developer', 'Help build our internal platforms that connect research computing clusters. You will implement performant microservices and manage large data stores.', '• Strong experience with Node.js, Express, or Go\n• Experience writing optimized SQL queries (PostgreSQL/SQLite)\n• Experience with Docker and Kubernetes is a plus', '• Competitive salary\n• Health/Dental/Vision plans\n• Generous education budget\n• Office games room and gym access', 'Pune, MH (Hybrid)', 'Contract', '₹12,00,000 - ₹18,00,000', 'Mid', 'Engineering')
      `);

      await run(`
        INSERT INTO resumes (candidate_id, file_name, file_url)
        VALUES
        (1, 'Aarav_Sharma_Resume.pdf', '/uploads/aarav_resume.pdf'),
        (2, 'Ishaan_Verma_Portfolio_Resume.pdf', '/uploads/ishaan_resume.pdf'),
        (3, 'Ananya_Iyer_Data_Science.pdf', '/uploads/ananya_resume.pdf')
      `);

      await run(`
        INSERT INTO job_applications (job_id, candidate_id, resume_id, status, cover_letter)
        VALUES
        (1, 1, 1, 'Reviewing', 'Dear Google DeepMind Team, I have been following your research on AlphaGo and AlphaFold and am extremely excited to apply for the Senior Research Engineer position. I bring 3 years of experience in high performance backend engineering and python training pipelines.'),
        (3, 2, 2, 'Pending', 'Hi Priya, I would love to join Creative Design Studio as a Lead Product Designer. I have been designing web apps for the past 5 years and love establishing design systems.'),
        (2, 1, 1, 'Interviewing', 'Tesla autopilot software engineering team: I am a software engineer with strong capabilities in C++ and Python. I look forward to interviewing for this position.'),
        (1, 3, 3, 'Rejected', 'Applying for the AI role. I have extensive experience in Python and data visualization.')
      `);

      await run(`
        INSERT INTO notifications (employer_id, candidate_id, message)
        VALUES
        (1, NULL, 'Aarav Sharma has applied for the Senior Research Engineer (AI) position.'),
        (3, NULL, 'Ishaan Verma has applied for the Lead Product Designer position.'),
        (2, NULL, 'Aarav Sharma has applied for the Autopilot software engineer position.'),
        (NULL, 1, 'Your application for Autopilot software engineer has been updated to Interviewing.')
      `);

      await run(`
        UPDATE job_listings 
        SET applications_count = (SELECT COUNT(*) FROM job_applications WHERE job_id = job_listings.id)
      `);
      
      console.log('Database seeded successfully.');
    }
  } catch (err) {
    console.error('Database init error:', err);
  }
};

module.exports = {
  db,
  run,
  get,
  all,
  initDb
};
