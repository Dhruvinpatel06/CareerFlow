const fs = require('fs');
const path = require('path');

const dbFilePath = process.env.VERCEL 
  ? path.join('/tmp', 'db.json') 
  : path.join(__dirname, 'db.json');

// In-memory data store structure
let store = {
  employers: [],
  candidates: [],
  job_listings: [],
  resumes: [],
  job_applications: [],
  notifications: []
};

// Save store to disk/tmp
const saveStore = () => {
  try {
    fs.writeFileSync(dbFilePath, JSON.stringify(store, null, 2), 'utf-8');
  } catch (err) {
    console.error('Failed to save db.json:', err);
  }
};

// Load store from disk/tmp if exists
const loadStore = () => {
  try {
    if (fs.existsSync(dbFilePath)) {
      const data = fs.readFileSync(dbFilePath, 'utf-8');
      store = JSON.parse(data);
    }
  } catch (err) {
    console.error('Failed to load db.json:', err);
  }
};

loadStore();

// Seed initial dataset if empty
const seedStore = () => {
  if (!store.employers || store.employers.length === 0) {
    store.employers = [
      { id: 1, name: 'Demis Hassabis', email: 'demis@deepmind.com', password: 'password', company_name: 'Google DeepMind', website: 'https://deepmind.google', bio: 'Leading AI research laboratory creating AGI responsibly.', logo_url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=150&q=80', created_at: new Date().toISOString() },
      { id: 2, name: 'Elon Musk', email: 'elon@tesla.com', password: 'password', company_name: 'Tesla Motors', website: 'https://tesla.com', bio: 'Accelerating the world transition to sustainable energy.', logo_url: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=150&q=80', created_at: new Date().toISOString() },
      { id: 3, name: 'Priya Nair', email: 'priya@studio.com', password: 'password', company_name: 'Creative Design Studio', website: 'https://creativedesign.in', bio: 'Bespoke UI/UX and product design agency in Bengaluru.', logo_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80', created_at: new Date().toISOString() },
      { id: 4, name: 'Vijay Malhotra', email: 'vijay@innovate.in', password: 'password', company_name: 'Innovate Tech India', website: 'https://innovatetech.in', bio: 'Building next-generation enterprise SaaS tools in Delhi.', logo_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80', created_at: new Date().toISOString() }
    ];

    store.candidates = [
      { id: 1, name: 'Aarav Sharma', email: 'alice@gmail.com', password: 'password', phone: '+91 98765 43210', bio: 'Senior Full Stack Software Engineer with 6+ years of experience building scalable Node.js and React applications.', title: 'Full Stack Developer', skills: 'React,Node.js,Express,SQLite,Tailwind,TypeScript', github_url: 'https://github.com', linkedin_url: 'https://linkedin.com', created_at: new Date().toISOString() },
      { id: 2, name: 'Ishaan Verma', email: 'bob@gmail.com', password: 'password', phone: '+91 98123 45678', bio: 'UI/UX Designer passionate about crafting accessible, high-converting digital products.', title: 'Product Designer', skills: 'Figma,UI/UX,Wireframing,Prototyping,Design Systems', github_url: 'https://github.com', linkedin_url: 'https://linkedin.com', created_at: new Date().toISOString() },
      { id: 3, name: 'Ananya Iyer', email: 'ananya@gmail.com', password: 'password', phone: '+91 97654 32109', bio: 'Data Scientist and AI researcher focusing on NLP and Large Language Models.', title: 'AI Researcher', skills: 'Python,PyTorch,JAX,Transformers,SQL', github_url: 'https://github.com', linkedin_url: 'https://linkedin.com', created_at: new Date().toISOString() }
    ];

    store.job_listings = [
      { id: 1, employer_id: 1, title: 'Senior Research Engineer (AI)', description: 'We are seeking a Senior Research Engineer to join our team in developing state-of-the-art AGI. You will collaborate with researchers to design, implement, and run massive-scale neural network training pipelines.', requirements: '• PhD or MS in Computer Science, Machine Learning, or related field\n• Strong Python skills and experience with JAX/PyTorch\n• Publications in top-tier ML venues (NeurIPS, ICML, ICLR) is a plus', benefits: '• Competitive salary and equity packages\n• Health, dental, and vision insurance\n• 401(k) matching and generous PTO\n• Free gourmet meals daily', location: 'Bengaluru, KA (Hybrid)', type: 'Full-time', salary_range: '₹35,00,000 - ₹50,00,000', experience_level: 'Senior', category: 'Engineering', status: 'Open', views_count: 142, applications_count: 2, created_at: new Date().toISOString() },
      { id: 2, employer_id: 2, title: 'Autopilot software engineer', description: 'Join the team building safety-critical software running on millions of Tesla vehicles. You will be responsible for creating robust real-time algorithms for computer vision and sensor fusion.', requirements: '• Excellent C++ programming skills\n• Solid understanding of linear algebra and multi-view geometry\n• Experience with embedded systems and RTOS is highly preferred', benefits: '• Competitive base salary and Tesla stock options\n• Relocation assistance\n• On-site gym, cafeteria, and vehicle discounts\n• Comprehensive health plans', location: 'Mumbai, MH (On-site)', type: 'Full-time', salary_range: '₹25,00,000 - ₹45,00,000', experience_level: 'Mid', category: 'Engineering', status: 'Open', views_count: 89, applications_count: 1, created_at: new Date().toISOString() },
      { id: 3, employer_id: 3, title: 'Lead Product Designer', description: 'Creative Design Studio is looking for a Lead Product Designer to guide our client projects from concept to pixel-perfect delivery. You will lead workshops, build interactive prototypes, and establish design systems.', requirements: '• 5+ years of design experience with a strong portfolio\n• Mastery of Figma, auto-layout, and components\n• Excellent client presentation and communication skills\n• Understanding of HTML/CSS is a big plus', benefits: '• Creative and flexible work environment\n• Modern work station budget\n• Annual design conference travel allowance\n• Health benefits and wellness stipend', location: 'Remote (India)', type: 'Full-time', salary_range: '₹18,00,000 - ₹28,00,000', experience_level: 'Senior', category: 'Design', status: 'Open', views_count: 110, applications_count: 1, created_at: new Date().toISOString() },
      { id: 4, employer_id: 4, title: 'Marketing & Content Manager', description: 'We need a creative, data-driven marketer to manage our social media channels, create engaging blog content, and run email newsletters. You will track campaign metrics and optimize for engagement.', requirements: '• 2+ years of experience in digital marketing or copy writing\n• Proficiency with Canva, Mailchimp, and Google Analytics\n• Excellent written communication and storytelling skills', benefits: '• Flexible working hours\n• Professional training budget\n• Paid holidays and health allowance', location: 'New Delhi, DL (Hybrid)', type: 'Part-time', salary_range: '₹6,00,000 - ₹9,00,000', experience_level: 'Entry', category: 'Marketing', status: 'Open', views_count: 45, applications_count: 0, created_at: new Date().toISOString() },
      { id: 5, employer_id: 1, title: 'Backend Web Developer', description: 'Help build our internal platforms that connect research computing clusters. You will implement performant microservices and manage large data stores.', requirements: '• Strong experience with Node.js, Express, or Go\n• Experience writing optimized SQL queries (PostgreSQL/SQLite)\n• Experience with Docker and Kubernetes is a plus', benefits: '• Competitive salary\n• Health/Dental/Vision plans\n• Generous education budget\n• Office games room and gym access', location: 'Pune, MH (Hybrid)', type: 'Contract', salary_range: '₹12,00,000 - ₹18,00,000', experience_level: 'Mid', category: 'Engineering', status: 'Open', views_count: 67, applications_count: 0, created_at: new Date().toISOString() }
    ];

    store.resumes = [
      { id: 1, candidate_id: 1, file_name: 'Aarav_Sharma_Resume.pdf', file_url: '/uploads/aarav_resume.pdf', uploaded_at: new Date().toISOString() },
      { id: 2, candidate_id: 2, file_name: 'Ishaan_Verma_Portfolio_Resume.pdf', file_url: '/uploads/ishaan_resume.pdf', uploaded_at: new Date().toISOString() },
      { id: 3, candidate_id: 3, file_name: 'Ananya_Iyer_Data_Science.pdf', file_url: '/uploads/ananya_resume.pdf', uploaded_at: new Date().toISOString() }
    ];

    store.job_applications = [
      { id: 1, job_id: 1, candidate_id: 1, resume_id: 1, status: 'Reviewing', cover_letter: 'Dear Google DeepMind Team, I have been following your research on AlphaGo and AlphaFold...', applied_at: new Date().toISOString(), updated_at: new Date().toISOString() },
      { id: 2, job_id: 3, candidate_id: 2, resume_id: 2, status: 'Pending', cover_letter: 'Hi Priya, I would love to join Creative Design Studio as a Lead Product Designer.', applied_at: new Date().toISOString(), updated_at: new Date().toISOString() },
      { id: 3, job_id: 2, candidate_id: 1, resume_id: 1, status: 'Interviewing', cover_letter: 'Tesla autopilot software engineering team: I am a software engineer with strong capabilities in C++.', applied_at: new Date().toISOString(), updated_at: new Date().toISOString() },
      { id: 4, job_id: 1, candidate_id: 3, resume_id: 3, status: 'Rejected', cover_letter: 'Applying for the AI role. I have extensive experience in Python.', applied_at: new Date().toISOString(), updated_at: new Date().toISOString() }
    ];

    store.notifications = [
      { id: 1, employer_id: 1, candidate_id: null, message: 'Aarav Sharma has applied for the Senior Research Engineer (AI) position.', is_read: 0, created_at: new Date().toISOString() },
      { id: 2, employer_id: 3, candidate_id: null, message: 'Ishaan Verma has applied for the Lead Product Designer position.', is_read: 0, created_at: new Date().toISOString() },
      { id: 3, employer_id: 2, candidate_id: null, message: 'Aarav Sharma has applied for the Autopilot software engineer position.', is_read: 0, created_at: new Date().toISOString() },
      { id: 4, employer_id: null, candidate_id: 1, message: 'Your application for Autopilot software engineer has been updated to Interviewing.', is_read: 0, created_at: new Date().toISOString() }
    ];

    saveStore();
  }
};

seedStore();

// Query runner helpers matching SQLite signatures
const run = async (sql, params = []) => {
  loadStore();
  const lowerSql = sql.toLowerCase().trim();

  if (lowerSql.startsWith('insert into employers')) {
    const newId = store.employers.length ? Math.max(...store.employers.map(e => e.id)) + 1 : 1;
    const newEmployer = {
      id: newId,
      name: params[0],
      email: params[1],
      password: params[2],
      company_name: params[3],
      website: params[4] || '',
      bio: params[5] || '',
      logo_url: params[6] || '',
      created_at: new Date().toISOString()
    };
    store.employers.push(newEmployer);
    saveStore();
    return { id: newId, changes: 1 };
  }

  if (lowerSql.startsWith('insert into candidates')) {
    const newId = store.candidates.length ? Math.max(...store.candidates.map(c => c.id)) + 1 : 1;
    const newCandidate = {
      id: newId,
      name: params[0],
      email: params[1],
      password: params[2],
      phone: params[3] || '',
      bio: params[4] || '',
      title: params[5] || '',
      skills: params[6] || '',
      github_url: params[7] || '',
      linkedin_url: params[8] || '',
      created_at: new Date().toISOString()
    };
    store.candidates.push(newCandidate);
    saveStore();
    return { id: newId, changes: 1 };
  }

  if (lowerSql.startsWith('insert into job_listings')) {
    const newId = store.job_listings.length ? Math.max(...store.job_listings.map(j => j.id)) + 1 : 1;
    const newJob = {
      id: newId,
      employer_id: Number(params[0]),
      title: params[1],
      description: params[2],
      requirements: params[3],
      benefits: params[4],
      location: params[5],
      type: params[6],
      salary_range: params[7],
      experience_level: params[8],
      category: params[9],
      status: 'Open',
      views_count: 0,
      applications_count: 0,
      created_at: new Date().toISOString()
    };
    store.job_listings.push(newJob);
    saveStore();
    return { id: newId, changes: 1 };
  }

  if (lowerSql.startsWith('insert into resumes')) {
    const newId = store.resumes.length ? Math.max(...store.resumes.map(r => r.id)) + 1 : 1;
    const newResume = {
      id: newId,
      candidate_id: Number(params[0]),
      file_name: params[1],
      file_url: params[2],
      uploaded_at: new Date().toISOString()
    };
    store.resumes.push(newResume);
    saveStore();
    return { id: newId, changes: 1 };
  }

  if (lowerSql.startsWith('insert into job_applications')) {
    const newId = store.job_applications.length ? Math.max(...store.job_applications.map(a => a.id)) + 1 : 1;
    const newApp = {
      id: newId,
      job_id: Number(params[0]),
      candidate_id: Number(params[1]),
      resume_id: params[2] ? Number(params[2]) : null,
      cover_letter: params[3] || '',
      status: 'Pending',
      applied_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    store.job_applications.push(newApp);
    
    // Update application count on job
    const job = store.job_listings.find(j => j.id === newApp.job_id);
    if (job) {
      job.applications_count = store.job_applications.filter(a => a.job_id === job.id).length;
    }
    
    saveStore();
    return { id: newId, changes: 1 };
  }

  if (lowerSql.startsWith('insert into notifications')) {
    const newId = store.notifications.length ? Math.max(...store.notifications.map(n => n.id)) + 1 : 1;
    const newNotif = {
      id: newId,
      employer_id: params[0] ? Number(params[0]) : null,
      candidate_id: params[1] ? Number(params[1]) : null,
      message: params[2],
      is_read: 0,
      created_at: new Date().toISOString()
    };
    store.notifications.push(newNotif);
    saveStore();
    return { id: newId, changes: 1 };
  }

  if (lowerSql.startsWith('update job_applications set status')) {
    const status = params[0];
    const appId = Number(params[1]);
    const app = store.job_applications.find(a => a.id === appId);
    if (app) {
      app.status = status;
      app.updated_at = new Date().toISOString();
      saveStore();
      return { id: appId, changes: 1 };
    }
  }

  if (lowerSql.startsWith('update job_listings set views_count')) {
    const jobId = Number(params[0]);
    const job = store.job_listings.find(j => j.id === jobId);
    if (job) {
      job.views_count = (job.views_count || 0) + 1;
      saveStore();
      return { id: jobId, changes: 1 };
    }
  }

  if (lowerSql.startsWith('delete from candidates')) {
    const candId = Number(params[0]);
    store.candidates = (store.candidates || []).filter(c => c.id !== candId);
    store.job_applications = (store.job_applications || []).filter(a => a.candidate_id !== candId);
    store.resumes = (store.resumes || []).filter(r => r.candidate_id !== candId);
    saveStore();
    return { id: candId, changes: 1 };
  }

  if (lowerSql.startsWith('delete from employers')) {
    const empId = Number(params[0]);
    store.employers = (store.employers || []).filter(e => e.id !== empId);
    const empJobs = (store.job_listings || []).filter(j => j.employer_id === empId).map(j => j.id);
    store.job_listings = (store.job_listings || []).filter(j => j.employer_id !== empId);
    store.job_applications = (store.job_applications || []).filter(a => !empJobs.includes(a.job_id));
    saveStore();
    return { id: empId, changes: 1 };
  }

  if (lowerSql.startsWith('update candidates set')) {
    const candidateId = Number(params[params.length - 1]);
    const candidate = store.candidates.find(c => c.id === candidateId);
    if (candidate) {
      if (params.length >= 7) {
        candidate.name = params[0];
        candidate.phone = params[1];
        candidate.bio = params[2];
        candidate.title = params[3];
        candidate.skills = params[4];
        candidate.github_url = params[5];
        candidate.linkedin_url = params[6];
      }
      saveStore();
      return { id: candidateId, changes: 1 };
    }
  }

  if (lowerSql.startsWith('update notifications set is_read = 1')) {
    const roleId = Number(params[0]);
    if (lowerSql.includes('employer_id')) {
      store.notifications.filter(n => n.employer_id === roleId).forEach(n => n.is_read = 1);
    } else {
      store.notifications.filter(n => n.candidate_id === roleId).forEach(n => n.is_read = 1);
    }
    saveStore();
    return { id: 0, changes: 1 };
  }

  saveStore();
  return { id: 0, changes: 1 };
};

const get = async (sql, params = []) => {
  loadStore();
  const lowerSql = sql.toLowerCase().trim();

  // SELECT COUNT queries
  if (lowerSql.includes('select count(*) as count')) {
    if (lowerSql.includes('from employers')) {
      return { count: (store.employers || []).length };
    }
    if (lowerSql.includes('from candidates')) {
      return { count: (store.candidates || []).length };
    }
    if (lowerSql.includes('from job_applications')) {
      if (lowerSql.includes('where job_id = ? and candidate_id = ?')) {
        const count = (store.job_applications || []).filter(a => a.job_id === Number(params[0]) && a.candidate_id === Number(params[1])).length;
        return { count };
      }
      return { count: (store.job_applications || []).length };
    }
    if (lowerSql.includes('from job_listings')) {
      if (lowerSql.includes("where status = 'open'")) {
        const count = (store.job_listings || []).filter(j => j.status === 'Open').length;
        return { count };
      }
      return { count: (store.job_listings || []).length };
    }
    return { count: 0 };
  }

  // Single Job Listing Details (matches "WHERE j.id = ?" or "WHERE id = ?")
  if (lowerSql.includes('from job_listings') && (lowerSql.includes('where j.id') || lowerSql.includes('where id') || lowerSql.includes('j.id = ?') || lowerSql.includes('id = ?'))) {
    const jobId = Number(params[0]);
    const job = (store.job_listings || []).find(j => j.id === jobId);
    if (!job) return null;
    const emp = (store.employers || []).find(e => e.id === job.employer_id);
    return {
      ...job,
      company_name: emp ? emp.company_name : 'Company',
      logo_url: emp ? emp.logo_url : '',
      website: emp ? emp.website : '',
      employer_bio: emp ? emp.bio : '',
      employer_email: emp ? emp.email : ''
    };
  }

  if (lowerSql.includes('from employers where email =')) {
    return (store.employers || []).find(e => e.email.toLowerCase() === (params[0] || '').toLowerCase()) || null;
  }

  if (lowerSql.includes('from candidates where email =')) {
    return (store.candidates || []).find(c => c.email.toLowerCase() === (params[0] || '').toLowerCase()) || null;
  }

  if (lowerSql.includes('from candidates where id =')) {
    return (store.candidates || []).find(c => c.id === Number(params[0])) || null;
  }

  if (lowerSql.includes('from employers where id =')) {
    return (store.employers || []).find(e => e.id === Number(params[0])) || null;
  }

  return null;
};

const all = async (sql, params = []) => {
  loadStore();
  const lowerSql = sql.toLowerCase().trim();

  if (lowerSql.includes('group by status')) {
    const counts = {};
    (store.job_applications || []).forEach(a => {
      const st = a.status || 'Pending';
      counts[st] = (counts[st] || 0) + 1;
    });
    return Object.keys(counts).map(st => ({ status: st, count: counts[st] }));
  }

  if (lowerSql.includes('group by category')) {
    const counts = {};
    (store.job_listings || []).forEach(j => {
      const cat = j.category || 'General';
      counts[cat] = (counts[cat] || 0) + 1;
    });
    return Object.keys(counts).map(cat => ({ category: cat, count: counts[cat] }));
  }

  if (lowerSql.includes('from job_applications ja') || lowerSql.includes('recent')) {
    const list = (store.job_applications || []).slice().sort((a, b) => new Date(b.applied_at) - new Date(a.applied_at)).slice(0, 10);
    return list.map(a => {
      const job = (store.job_listings || []).find(j => j.id === a.job_id);
      const cand = (store.candidates || []).find(c => c.id === a.candidate_id);
      const emp = job ? (store.employers || []).find(e => e.id === job.employer_id) : null;
      return {
        ...a,
        job_title: job ? job.title : 'Position',
        candidate_name: cand ? cand.name : 'Candidate',
        company_name: emp ? emp.company_name : 'Company'
      };
    });
  }

  if (lowerSql.includes('from job_listings')) {
    let result = (store.job_listings || []).map(j => {
      const emp = (store.employers || []).find(e => e.id === j.employer_id);
      return {
        ...j,
        company_name: emp ? emp.company_name : 'Company',
        logo_url: emp ? emp.logo_url : ''
      };
    });

    if (params && params.length) {
      if (lowerSql.includes('where employer_id =')) {
        result = result.filter(j => j.employer_id === Number(params[0]));
      }
    }
    return result;
  }

  if (lowerSql.includes('from job_applications')) {
    let result = (store.job_applications || []).map(a => {
      const job = (store.job_listings || []).find(j => j.id === a.job_id);
      const cand = (store.candidates || []).find(c => c.id === a.candidate_id);
      const res = (store.resumes || []).find(r => r.id === a.resume_id);
      const emp = job ? (store.employers || []).find(e => e.id === job.employer_id) : null;
      return {
        ...a,
        job_title: job ? job.title : 'Position',
        company_name: emp ? emp.company_name : 'Company',
        location: job ? job.location : '',
        salary_range: job ? job.salary_range : '',
        type: job ? job.type : '',
        candidate_name: cand ? cand.name : 'Candidate',
        candidate_email: cand ? cand.email : '',
        candidate_phone: cand ? cand.phone : '',
        candidate_title: cand ? cand.title : '',
        candidate_skills: cand ? cand.skills : '',
        resume_file_name: res ? res.file_name : null,
        resume_file_url: res ? res.file_url : null
      };
    });

    if (lowerSql.includes('where candidate_id =')) {
      result = result.filter(a => a.candidate_id === Number(params[0]));
    } else if (lowerSql.includes('where job_id =')) {
      result = result.filter(a => a.job_id === Number(params[0]));
    }
    return result;
  }

  if (lowerSql.includes('from resumes where candidate_id =')) {
    return (store.resumes || []).filter(r => r.candidate_id === Number(params[0]));
  }

  if (lowerSql.includes('from notifications')) {
    if (lowerSql.includes('employer_id =')) {
      return (store.notifications || []).filter(n => n.employer_id === Number(params[0])).sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    }
    if (lowerSql.includes('candidate_id =')) {
      return (store.notifications || []).filter(n => n.candidate_id === Number(params[0])).sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    }
    return store.notifications || [];
  }

  if (lowerSql.includes('from candidates')) {
    return store.candidates || [];
  }

  if (lowerSql.includes('from employers')) {
    return store.employers || [];
  }

  return [];
};

const initDb = async () => {
  seedStore();
  return Promise.resolve();
};

module.exports = {
  db: null,
  run,
  get,
  all,
  initDb
};
