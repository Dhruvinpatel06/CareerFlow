import React, { useState, useEffect, useRef } from 'react';
import { 
  Briefcase, 
  MapPin, 
  Clock, 
  IndianRupee, 
  Search, 
  Building2, 
  FileText, 
  Bell, 
  LogOut, 
  PlusCircle, 
  SlidersHorizontal, 
  Users, 
  CheckCircle2, 
  XCircle, 
  AlertCircle, 
  Send, 
  ChevronRight, 
  TrendingUp, 
  PieChart, 
  UploadCloud, 
  Info,
  Trash2
} from 'lucide-react';
import './App.css';

const isLocalhost = typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
const API_BASE = isLocalhost ? 'http://localhost:5000/api' : '/api';
const getFileUrl = (relativeUrl) => {
  if (!relativeUrl) return '#';
  if (relativeUrl.startsWith('http')) return relativeUrl;
  return isLocalhost ? `http://localhost:5000${relativeUrl}` : relativeUrl;
};

function App() {
  // Authentication & Session
  const [user, setUser] = useState(null);
  const [role, setRole] = useState(null); // 'candidate', 'employer', 'admin', null
  const [authMode, setAuthMode] = useState('login'); // 'login', 'register'
  const [authRole, setAuthRole] = useState('candidate'); // 'candidate', 'employer'
  const [showAuthModal, setShowAuthModal] = useState(false);

  // Quick Login Info
  const mockUsers = [
    { email: 'alice@gmail.com', password: 'password', label: 'Aarav (Candidate)', role: 'candidate' },
    { email: 'demis@deepmind.com', password: 'password', label: 'Rajesh (Employer - DeepMind)', role: 'employer' }
  ];

  // Forms State
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  
  // Registration Form Candidate
  const [candName, setCandName] = useState('');
  const [candEmail, setCandEmail] = useState('');
  const [candPassword, setCandPassword] = useState('');
  const [candPhone, setCandPhone] = useState('');
  const [candTitle, setCandTitle] = useState('');
  const [candBio, setCandBio] = useState('');
  const [candSkills, setCandSkills] = useState('');
  const [candGithub, setCandGithub] = useState('');
  const [candLinkedin, setCandLinkedin] = useState('');

  // Registration Form Employer
  const [empName, setEmpName] = useState('');
  const [empEmail, setEmpEmail] = useState('');
  const [empPassword, setEmpPassword] = useState('');
  const [empCompanyName, setEmpCompanyName] = useState('');
  const [empWebsite, setEmpWebsite] = useState('');
  const [empBio, setEmpBio] = useState('');
  const [empLogo, setEmpLogo] = useState('');

  // App Navigation
  const [currentTab, setCurrentTab] = useState('jobs'); // jobs, applications, resumes, post-job, manage-jobs, reports, users

  // Job Search / List State
  const [jobs, setJobs] = useState([]);
  const [selectedJob, setSelectedJob] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [locationQuery, setLocationQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');
  const [expFilter, setExpFilter] = useState('All');
  const [showFilters, setShowFilters] = useState(false);

  // Application / Resume States
  const [candidateApps, setCandidateApps] = useState([]);
  const [employerApps, setEmployerApps] = useState([]);
  const [candidateResumes, setCandidateResumes] = useState([]);
  const [selectedResumeId, setSelectedResumeId] = useState('');
  const [coverLetter, setCoverLetter] = useState('');
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [applyJobId, setApplyJobId] = useState(null);
  const [applyJobTitle, setApplyJobTitle] = useState('');

  // Employer Post Job State
  const [newJobTitle, setNewJobTitle] = useState('');
  const [newJobCategory, setNewJobCategory] = useState('Engineering');
  const [newJobType, setNewJobType] = useState('Full-time');
  const [newJobExp, setNewJobExp] = useState('Mid');
  const [newJobLocation, setNewJobLocation] = useState('');
  const [newJobSalary, setNewJobSalary] = useState('');
  const [newJobDesc, setNewJobDesc] = useState('');
  const [newJobReq, setNewJobReq] = useState('');
  const [newJobBenefits, setNewJobBenefits] = useState('');

  // Notifications State
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);

  // Reports / Admin States
  const [statistics, setStatistics] = useState(null);
  const [adminUsers, setAdminUsers] = useState({ candidates: [], employers: [] });

  // Upload Reference
  const fileInputRef = useRef(null);
  const [uploadMessage, setUploadMessage] = useState('');

  // UI Feedback Toast
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' });

  const showToast = (message, type = 'success') => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast({ show: false, message: '', type: 'success' }), 4000);
  };

  // Initial Fetch & Login recovery
  useEffect(() => {
    fetchJobs();
    try {
      const storedUser = localStorage.getItem('jb_user');
      const storedRole = localStorage.getItem('jb_role');
      if (storedUser && storedRole) {
        const parsedUser = JSON.parse(storedUser);
        setUser(parsedUser);
        setRole(storedRole);
        
        // Redirect to role appropriate tab
        if (storedRole === 'admin') setCurrentTab('reports');
        else if (storedRole === 'employer') setCurrentTab('manage-jobs');
        else setCurrentTab('jobs');
      }
    } catch (e) {
      console.error('Failed to parse stored user:', e);
      localStorage.removeItem('jb_user');
      localStorage.removeItem('jb_role');
    }
  }, []);

  // Fetch when role or tab changes
  useEffect(() => {
    if (user && role) {
      fetchNotifications();
      if (currentTab === 'applications') {
        fetchApplications();
      }
      if (currentTab === 'resumes' && role === 'candidate') {
        fetchCandidateResumes();
      }
      if (currentTab === 'reports') {
        fetchStatistics();
      }
      if (currentTab === 'users') {
        fetchAdminUsers();
      }
    }
  }, [role, currentTab, user]);

  // Fetch Jobs function
  const fetchJobs = async () => {
    try {
      const params = new URLSearchParams();
      if (searchQuery) params.append('search', searchQuery);
      if (locationQuery) params.append('location', locationQuery);
      if (categoryFilter !== 'All') params.append('category', categoryFilter);
      if (typeFilter !== 'All') params.append('type', typeFilter);
      if (expFilter !== 'All') params.append('experienceLevel', expFilter);
      
      const res = await fetch(`${API_BASE}/jobs?${params.toString()}`);
      const data = await res.json();
      setJobs(data);
      if (data.length > 0 && !selectedJob) {
        fetchSelectedJob(data[0].id);
      } else if (data.length === 0) {
        setSelectedJob(null);
      }
    } catch (err) {
      console.error('Error fetching jobs:', err);
    }
  };

  const fetchSelectedJob = async (id) => {
    try {
      const res = await fetch(`${API_BASE}/jobs/${id}`);
      const data = await res.json();
      if (data.error) {
        showToast(data.error, 'error');
        return;
      }
      setSelectedJob(data);
    } catch (err) {
      console.error('Error fetching job detail:', err);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchJobs();
  };

  const handleResetSearch = () => {
    setSearchQuery('');
    setLocationQuery('');
    setCategoryFilter('All');
    setTypeFilter('All');
    setExpFilter('All');
    setTimeout(() => {
      fetchJobs();
    }, 50);
  };

  // Auth Operations
  const handleLogin = async (e) => {
    if (e) e.preventDefault();
    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginEmail, password: loginPassword })
      });
      const data = await res.json();
      if (data.error) {
        showToast(data.error, 'error');
        return;
      }
      setUser(data.user);
      setRole(data.role);
      localStorage.setItem('jb_user', JSON.stringify(data.user));
      localStorage.setItem('jb_role', data.role);
      showToast(`Welcome back, ${data.user.name}!`);
      setShowAuthModal(false);
      
      // Reset forms
      setLoginEmail('');
      setLoginPassword('');

      if (data.role === 'admin') setCurrentTab('reports');
      else if (data.role === 'employer') setCurrentTab('manage-jobs');
      else setCurrentTab('jobs');
    } catch (err) {
      showToast('Login failed', 'error');
    }
  };

  const handleQuickLogin = async (email, password) => {
    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (data.error) {
        showToast(data.error, 'error');
        return;
      }
      setUser(data.user);
      setRole(data.role);
      localStorage.setItem('jb_user', JSON.stringify(data.user));
      localStorage.setItem('jb_role', data.role);
      showToast(`Logged in as ${data.user.name} (${data.role.toUpperCase()})`);
      
      if (data.role === 'admin') setCurrentTab('reports');
      else if (data.role === 'employer') setCurrentTab('manage-jobs');
      else setCurrentTab('jobs');
    } catch (err) {
      showToast('Quick login failed', 'error');
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      let payload = {};
      let endpoint = '';
      if (authRole === 'candidate') {
        endpoint = '/auth/register-candidate';
        payload = {
          name: candName,
          email: candEmail,
          password: candPassword,
          phone: candPhone,
          bio: candBio,
          title: candTitle,
          skills: candSkills,
          githubUrl: candGithub,
          linkedinUrl: candLinkedin
        };
      } else {
        endpoint = '/auth/register-employer';
        payload = {
          name: empName,
          email: empEmail,
          password: empPassword,
          companyName: empCompanyName,
          website: empWebsite,
          bio: empBio,
          logoUrl: empLogo
        };
      }

      const res = await fetch(`${API_BASE}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.error) {
        showToast(data.error, 'error');
        return;
      }
      setUser(data.user);
      setRole(data.role);
      localStorage.setItem('jb_user', JSON.stringify(data.user));
      localStorage.setItem('jb_role', data.role);
      showToast('Registration successful! Welcome.');
      setShowAuthModal(false);

      // Clean register states
      setCandName(''); setCandEmail(''); setCandPassword(''); setCandPhone('');
      setCandTitle(''); setCandBio(''); setCandSkills(''); setCandGithub(''); setCandLinkedin('');
      setEmpName(''); setEmpEmail(''); setEmpPassword(''); setEmpCompanyName('');
      setEmpWebsite(''); setEmpBio(''); setEmpLogo('');

      if (data.role === 'employer') setCurrentTab('manage-jobs');
      else setCurrentTab('jobs');
    } catch (err) {
      showToast('Registration failed', 'error');
    }
  };

  const handleLogout = () => {
    setUser(null);
    setRole(null);
    localStorage.removeItem('jb_user');
    localStorage.removeItem('jb_role');
    setCurrentTab('jobs');
    setCandidateApps([]);
    setEmployerApps([]);
    setNotifications([]);
    showToast('Logged out successfully.');
  };

  // Applications
  const fetchApplications = async () => {
    if (!user) return;
    try {
      const endpoint = role === 'candidate' 
        ? `/applications/candidate/${user.id}` 
        : `/applications/employer/${user.id}`;
      const res = await fetch(`${API_BASE}${endpoint}`);
      const data = await res.json();
      if (role === 'candidate') {
        setCandidateApps(data);
      } else {
        setEmployerApps(data);
      }
    } catch (err) {
      console.error('Error fetching applications:', err);
    }
  };

  // Resumes
  const fetchCandidateResumes = async () => {
    if (!user || role !== 'candidate') return;
    try {
      const res = await fetch(`${API_BASE}/resumes/candidate/${user.id}`);
      const data = await res.json();
      setCandidateResumes(data);
      if (data.length > 0 && !selectedResumeId) {
        setSelectedResumeId(data[0].id);
      }
    } catch (err) {
      console.error('Error fetching resumes:', err);
    }
  };

  // File upload handler
  const handleResumeUploadSubmit = async (e) => {
    e.preventDefault();
    const file = fileInputRef.current?.files[0];
    if (!file) {
      showToast('Please select a file to upload.', 'error');
      return;
    }

    const formData = new FormData();
    formData.append('resume', file);
    formData.append('candidateId', user.id);

    setUploadMessage('Uploading...');
    try {
      const res = await fetch(`${API_BASE}/resumes/upload`, {
        method: 'POST',
        body: formData
      });
      const data = await res.json();
      if (data.error) {
        showToast(data.error, 'error');
        setUploadMessage('');
        return;
      }
      showToast('Resume uploaded successfully!');
      setUploadMessage('');
      if (fileInputRef.current) fileInputRef.current.value = '';
      fetchCandidateResumes();
    } catch (err) {
      showToast('Resume upload failed.', 'error');
      setUploadMessage('');
    }
  };

  // Apply Job submit
  const handleApplySubmit = async (e) => {
    e.preventDefault();
    if (!selectedResumeId) {
      showToast('Please upload or select a resume first.', 'error');
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/applications`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jobId: applyJobId,
          candidateId: user.id,
          resumeId: selectedResumeId,
          coverLetter
        })
      });
      const data = await res.json();
      if (data.error) {
        showToast(data.error, 'error');
        return;
      }
      showToast('Application submitted successfully!');
      setShowApplyModal(false);
      setCoverLetter('');
      // refresh jobs count
      fetchJobs();
      if (selectedJob && selectedJob.id === applyJobId) {
        fetchSelectedJob(applyJobId);
      }
    } catch (err) {
      showToast('Application submission failed.', 'error');
    }
  };

  const openApplyModal = (jobId, jobTitle) => {
    if (!user || role !== 'candidate') {
      setAuthMode('login');
      setShowAuthModal(true);
      showToast('Please login as a Candidate to apply for jobs.', 'info');
      return;
    }
    setApplyJobId(jobId);
    setApplyJobTitle(jobTitle);
    fetchCandidateResumes();
    setShowApplyModal(true);
  };

  // Employer Post Job
  const handlePostJob = async (e) => {
    e.preventDefault();
    if (!newJobTitle || !newJobLocation || !newJobDesc) {
      showToast('Please fill out all required fields.', 'error');
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/jobs`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          employerId: user.id,
          title: newJobTitle,
          category: newJobCategory,
          type: newJobType,
          experienceLevel: newJobExp,
          location: newJobLocation,
          salaryRange: newJobSalary,
          description: newJobDesc,
          requirements: newJobReq,
          benefits: newJobBenefits
        })
      });
      const data = await res.json();
      if (data.error) {
        showToast(data.error, 'error');
        return;
      }
      showToast('Job posted successfully!');
      
      // Clean form fields
      setNewJobTitle(''); setNewJobLocation(''); setNewJobSalary('');
      setNewJobDesc(''); setNewJobReq(''); setNewJobBenefits('');
      
      setCurrentTab('manage-jobs');
      fetchJobs();
    } catch (err) {
      showToast('Failed to post job.', 'error');
    }
  };

  // Employer toggle job status (Open/Closed)
  const toggleJobStatus = async (job) => {
    const newStatus = job.status === 'Open' ? 'Closed' : 'Open';
    try {
      const res = await fetch(`${API_BASE}/jobs/${job.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      const data = await res.json();
      if (data.error) {
        showToast(data.error, 'error');
        return;
      }
      showToast(`Job listing is now ${newStatus}.`);
      fetchJobs(); // refresh job lists
    } catch (err) {
      showToast('Failed to toggle job status.', 'error');
    }
  };

  // Delete Job Listing
  const handleDeleteJob = async (id) => {
    if (!window.confirm('Are you sure you want to delete this job listing? This action cannot be undone.')) return;
    try {
      const res = await fetch(`${API_BASE}/jobs/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.error) {
        showToast(data.error, 'error');
        return;
      }
      showToast('Job listing deleted.');
      fetchJobs();
    } catch (err) {
      showToast('Failed to delete job.', 'error');
    }
  };

  // Employer Update Application Status
  const handleUpdateAppStatus = async (appId, newStatus) => {
    try {
      const res = await fetch(`${API_BASE}/applications/${appId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      const data = await res.json();
      if (data.error) {
        showToast(data.error, 'error');
        return;
      }
      showToast(`Application updated to: ${newStatus}`);
      fetchApplications();
    } catch (err) {
      showToast('Failed to update status.', 'error');
    }
  };

  // Notifications
  const fetchNotifications = async () => {
    if (!user || role === 'admin') {
      setNotifications([]);
      return;
    }
    try {
      const res = await fetch(`${API_BASE}/notifications/${role}/${user.id}`);
      const data = await res.json();
      if (Array.isArray(data)) {
        setNotifications(data);
      } else {
        setNotifications([]);
      }
    } catch (err) {
      console.error('Error fetching notifications:', err);
      setNotifications([]);
    }
  };

  const handleMarkNotificationRead = async (id) => {
    try {
      await fetch(`${API_BASE}/notifications/${id}/read`, { method: 'PUT' });
      fetchNotifications();
    } catch (err) {
      console.error('Error reading notification:', err);
    }
  };

  // Reports
  const fetchStatistics = async () => {
    try {
      const res = await fetch(`${API_BASE}/reports/statistics`);
      const data = await res.json();
      setStatistics(data);
    } catch (err) {
      console.error('Error fetching stats:', err);
    }
  };

  // Admin User List
  const fetchAdminUsers = async () => {
    try {
      const res = await fetch(`${API_BASE}/admin/users`);
      const data = await res.json();
      setAdminUsers(data);
    } catch (err) {
      console.error('Error fetching admin users:', err);
    }
  };

  const handleDeleteUser = async (userType, id) => {
    if (!window.confirm(`Are you sure you want to delete this ${userType}? This will delete all associated listings, resumes, and applications.`)) return;
    try {
      const endpoint = userType === 'candidate' ? `/admin/candidate/${id}` : `/admin/employer/${id}`;
      const res = await fetch(`${API_BASE}${endpoint}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.error) {
        showToast(data.error, 'error');
        return;
      }
      showToast(`${userType.toUpperCase()} deleted successfully.`);
      fetchAdminUsers();
      fetchJobs();
    } catch (err) {
      showToast('Failed to delete user.', 'error');
    }
  };

  const unreadNotificationsCount = Array.isArray(notifications)
    ? notifications.filter(n => n.is_read === 0).length
    : 0;

  return (
    <div>
      {/* Toast Alert */}
      {toast.show && (
        <div style={{
          position: 'fixed',
          bottom: '24px',
          right: '24px',
          backgroundColor: toast.type === 'error' ? '#ef4444' : '#16a34a',
          color: 'white',
          padding: '12px 24px',
          borderRadius: '8px',
          boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
          zIndex: 999,
          fontWeight: '600',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          animation: 'slideDown 0.3s ease-out'
        }}>
          {toast.type === 'error' ? <XCircle size={18} /> : <CheckCircle2 size={18} />}
          {toast.message}
        </div>
      )}



      {/* Navigation Header */}
      <header className="navbar">
        <div className="container nav-container">
          <div className="logo" onClick={() => setCurrentTab('jobs')}>
            <div className="logo-icon">💼</div>
            <span>CareerFlow</span>
          </div>

          <nav>
            <ul className="nav-menu">
              {/* Public & Candidate Link */}
              {(!role || role === 'candidate') && (
                <li>
                  <span 
                    className={`nav-link ${currentTab === 'jobs' ? 'active' : ''}`}
                    onClick={() => setCurrentTab('jobs')}
                  >
                    <Briefcase size={16} /> Explore Jobs
                  </span>
                </li>
              )}

              {/* Candidate exclusive links */}
              {role === 'candidate' && (
                <>
                  <li>
                    <span 
                      className={`nav-link ${currentTab === 'applications' ? 'active' : ''}`}
                      onClick={() => setCurrentTab('applications')}
                    >
                      <FileText size={16} /> My Applications
                    </span>
                  </li>
                  <li>
                    <span 
                      className={`nav-link ${currentTab === 'resumes' ? 'active' : ''}`}
                      onClick={() => {
                        fetchCandidateResumes();
                        setCurrentTab('resumes');
                      }}
                    >
                      <UploadCloud size={16} /> My Resumes
                    </span>
                  </li>
                </>
              )}

              {/* Employer exclusive links */}
              {role === 'employer' && (
                <>
                  <li>
                    <span 
                      className={`nav-link ${currentTab === 'manage-jobs' ? 'active' : ''}`}
                      onClick={() => setCurrentTab('manage-jobs')}
                    >
                      <SlidersHorizontal size={16} /> Manage Listings
                    </span>
                  </li>
                  <li>
                    <span 
                      className={`nav-link ${currentTab === 'post-job' ? 'active' : ''}`}
                      onClick={() => setCurrentTab('post-job')}
                    >
                      <PlusCircle size={16} /> Post a Job
                    </span>
                  </li>
                  <li>
                    <span 
                      className={`nav-link ${currentTab === 'applications' ? 'active' : ''}`}
                      onClick={() => setCurrentTab('applications')}
                    >
                      <Users size={16} /> Received Applications
                    </span>
                  </li>
                </>
              )}

              {/* Admin links */}
              {role === 'admin' && (
                <>
                  <li>
                    <span 
                      className={`nav-link ${currentTab === 'reports' ? 'active' : ''}`}
                      onClick={() => setCurrentTab('reports')}
                    >
                      <PieChart size={16} /> Reporting Statistics
                    </span>
                  </li>
                  <li>
                    <span 
                      className={`nav-link ${currentTab === 'users' ? 'active' : ''}`}
                      onClick={() => setCurrentTab('users')}
                    >
                      <Users size={16} /> User Management
                    </span>
                  </li>
                </>
              )}
            </ul>
          </nav>

          <div className="nav-actions">
            {/* Notification bell */}
            {user && (
              <div className="notification-bell-wrapper" onClick={() => {
                fetchNotifications();
                setShowNotifications(!showNotifications);
              }}>
                <Bell size={20} className="nav-link" style={{ padding: '4px' }} />
                {unreadNotificationsCount > 0 && (
                  <span className="notification-badge">{unreadNotificationsCount}</span>
                )}

                {showNotifications && (
                  <div className="notification-dropdown">
                    <div style={{ padding: '12px 16px', fontWeight: 'bold', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'between' }}>
                      <span>Notifications</span>
                      <span style={{ fontSize: '11px', color: 'var(--text-light)', cursor: 'pointer' }} onClick={() => setShowNotifications(false)}>Close</span>
                    </div>
                    <div style={{ maxHeight: '250px', overflowY: 'auto' }}>
                      {(!Array.isArray(notifications) || notifications.length === 0) ? (
                        <div style={{ padding: '16px', textALign: 'center', fontSize: '12px', color: 'var(--text-light)' }}>
                          No notifications yet.
                        </div>
                      ) : (
                        notifications.map((notif) => (
                          <div 
                            key={notif.id} 
                            className={`notification-item ${notif.is_read === 0 ? 'unread' : ''}`}
                            onClick={() => handleMarkNotificationRead(notif.id)}
                          >
                            <div style={{ marginBottom: '4px' }}>{notif.message}</div>
                            <div style={{ fontSize: '10px', color: 'var(--text-light)' }}>
                              {new Date(notif.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Profile / Auth Button */}
            {user ? (
              <div className="flex align-center gap-3">
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontWeight: '700', fontSize: '13px' }}>{user.name}</div>
                  <div style={{ fontSize: '11px', color: 'var(--primary)', textTransform: 'capitalize', fontWeight: '600' }}>
                    {role === 'employer' ? `${user.company_name} (Employer)` : role}
                  </div>
                </div>
                <button 
                  className="btn btn-outline btn-sm"
                  onClick={handleLogout}
                >
                  Logout
                </button>
              </div>
            ) : (
              <button 
                className="btn btn-primary btn-sm"
                onClick={() => {
                  setAuthMode('login');
                  setShowAuthModal(true);
                }}
              >
                Sign In / Join
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Body */}
      <main className="container">
        {/* TAB 1: Explore Jobs / General Board */}
        {currentTab === 'jobs' && (
          <div>
            {/* Hero */}
            <section className="hero">
              <div className="hero-pill">
                <TrendingUp size={14} /> Over 10,000+ Verified Tech & Creative Opportunities
              </div>
              <h1 className="hero-title">
                Discover Your Next <span>Career Breakthrough</span>
              </h1>
              <p className="hero-subtitle">
                Connect directly with leading tech companies and high-growth startups. Verified listings, instant application tracking, and zero recruitment noise.
              </p>

              {/* Search Bar */}
              <form onSubmit={handleSearchSubmit} className="search-wrapper">
                <div className="search-input-group">
                  <Search size={18} />
                  <input 
                    type="text" 
                    placeholder="Job Title, Tech Stack, or Keyword" 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                <div className="search-input-group">
                  <MapPin size={18} />
                  <input 
                    type="text" 
                    placeholder="City, State or 'Remote'" 
                    value={locationQuery}
                    onChange={(e) => setLocationQuery(e.target.value)}
                  />
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                    Search Jobs
                  </button>
                  <button 
                    type="button" 
                    className="btn btn-outline" 
                    style={{ padding: '10px 14px' }}
                    onClick={() => setShowFilters(!showFilters)}
                    title="Toggle Filters"
                  >
                    <SlidersHorizontal size={16} />
                  </button>
                </div>
              </form>

              {/* Quick Tags */}
              <div className="quick-tags">
                <span className="quick-tag-label">Popular Searches:</span>
                {['Engineering', 'Design', 'Full-time', 'Remote', 'Bengaluru', 'Mumbai'].map((tag) => (
                  <span 
                    key={tag} 
                    className="quick-tag-chip"
                    onClick={() => {
                      if (['Engineering', 'Design'].includes(tag)) setCategoryFilter(tag);
                      else if (['Full-time'].includes(tag)) setTypeFilter(tag);
                      else setLocationQuery(tag);
                      setTimeout(() => fetchJobs(), 50);
                    }}
                  >
                    {tag}
                  </span>
                ))}
              </div>

              {/* Advanced Filters */}
              {showFilters && (
                <div className="advanced-filters-row">
                  <select 
                    className="filter-select"
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                  >
                    <option value="All">All Categories</option>
                    <option value="Engineering">Engineering</option>
                    <option value="Design">Design</option>
                    <option value="Product">Product</option>
                    <option value="Marketing">Marketing</option>
                  </select>

                  <select 
                    className="filter-select"
                    value={typeFilter}
                    onChange={(e) => setTypeFilter(e.target.value)}
                  >
                    <option value="All">All Types</option>
                    <option value="Full-time">Full-time</option>
                    <option value="Part-time">Part-time</option>
                    <option value="Contract">Contract</option>
                    <option value="Internship">Internship</option>
                  </select>

                  <select 
                    className="filter-select"
                    value={expFilter}
                    onChange={(e) => setExpFilter(e.target.value)}
                  >
                    <option value="All">All Experience</option>
                    <option value="Entry">Entry Level</option>
                    <option value="Mid">Mid Level</option>
                    <option value="Senior">Senior Level</option>
                  </select>

                  <button 
                    type="button" 
                    className="btn btn-outline btn-sm" 
                    onClick={handleResetSearch}
                    style={{ backgroundColor: '#fee2e2', color: '#dc2626', borderColor: '#fca5a5' }}
                  >
                    Reset Filters
                  </button>
                </div>
              )}
            </section>

            {/* Split Screen View */}
            <div className="split-layout">
              {/* Left Side: Job Cards list */}
              <div className="listings-panel">
                <div style={{ marginBottom: '8px', fontSize: '13px', fontWeight: 'bold', color: 'var(--text-muted)' }}>
                  Showing {jobs.length} open job listings
                </div>
                
                {jobs.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '48px 16px', background: 'white', borderRadius: '12px', border: '1px solid var(--border)' }}>
                    <AlertCircle size={32} style={{ color: 'var(--text-light)', marginBottom: '8px' }} />
                    <p style={{ fontWeight: 'bold', color: 'var(--text-main)' }}>No jobs found matching your criteria.</p>
                    <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Try modifying your keywords or clearing the filters.</p>
                  </div>
                ) : (
                  jobs.map((job) => (
                    <div 
                      key={job.id} 
                      className={`job-card ${selectedJob && selectedJob.id === job.id ? 'active' : ''}`}
                      onClick={() => fetchSelectedJob(job.id)}
                    >
                      <img 
                        src={job.logo_url} 
                        alt={job.company_name} 
                        className="company-logo" 
                        onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=100&auto=format&fit=crop&q=60' }}
                      />
                      <div className="job-card-details">
                        <div className="job-card-title">{job.title}</div>
                        <div className="job-card-company">{job.company_name}</div>
                        <div className="job-card-meta">
                          <span><MapPin size={12} /> {job.location}</span>
                          <span><Clock size={12} /> {job.type}</span>
                          {job.salary_range && <span><IndianRupee size={12} /> {job.salary_range}</span>}
                        </div>
                        <div style={{ marginTop: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span className="badge badge-pending" style={{ textTransform: 'capitalize', fontSize: '10px' }}>
                            {job.category}
                          </span>
                          <span style={{ fontSize: '10px', color: 'var(--text-light)' }}>
                            {new Date(job.created_at).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Right Side: Selected Job detail page */}
              <div className="detail-panel">
                {selectedJob ? (
                  <div>
                    <div className="detail-header">
                      <div className="detail-title-group">
                        <img 
                          src={selectedJob.logo_url} 
                          alt={selectedJob.company_name} 
                          className="detail-logo"
                          onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=100&auto=format&fit=crop&q=60' }}
                        />
                        <div>
                          <h2 className="detail-title">{selectedJob.title}</h2>
                          <div className="detail-company">
                            <Building2 size={16} /> 
                            <span>{selectedJob.company_name}</span>
                            {selectedJob.website && (
                              <a href={selectedJob.website} target="_blank" rel="noopener noreferrer" style={{ fontSize: '12px', fontWeight: 'normal' }}>
                                Visit Website ↗
                              </a>
                            )}
                          </div>
                        </div>
                      </div>
                      
                      <div>
                        {selectedJob.status === 'Open' ? (
                          <button 
                            className="btn btn-primary"
                            onClick={() => openApplyModal(selectedJob.id, selectedJob.title)}
                          >
                            Apply Now
                          </button>
                        ) : (
                          <span className="badge badge-rejected" style={{ padding: '8px 16px', fontSize: '13px' }}>Closed</span>
                        )}
                      </div>
                    </div>

                    {/* Metadata Grid */}
                    <div className="detail-meta-grid">
                      <div className="detail-meta-item">
                        <span className="detail-meta-label">Location</span>
                        <span className="detail-meta-value"><MapPin size={14} /> {selectedJob.location}</span>
                      </div>
                      <div className="detail-meta-item">
                        <span className="detail-meta-label">Job Type</span>
                        <span className="detail-meta-value"><Clock size={14} /> {selectedJob.type}</span>
                      </div>
                      <div className="detail-meta-item">
                        <span className="detail-meta-label">Salary Range</span>
                        <span className="detail-meta-value"><IndianRupee size={14} /> {selectedJob.salary_range || 'Undisclosed'}</span>
                      </div>
                      <div className="detail-meta-item">
                        <span className="detail-meta-label">Experience</span>
                        <span className="detail-meta-value">{selectedJob.experience_level || 'All Levels'}</span>
                      </div>
                    </div>

                    {/* Job Details */}
                    <div className="detail-section">
                      <h3 className="detail-section-title">Job Description</h3>
                      <p className="detail-body-text">{selectedJob.description}</p>
                    </div>

                    {selectedJob.requirements && (
                      <div className="detail-section">
                        <h3 className="detail-section-title">Requirements</h3>
                        <p className="detail-body-text">{selectedJob.requirements}</p>
                      </div>
                    )}

                    {selectedJob.benefits && (
                      <div className="detail-section">
                        <h3 className="detail-section-title">Benefits & Perks</h3>
                        <p className="detail-body-text">{selectedJob.benefits}</p>
                      </div>
                    )}

                    {/* About Company */}
                    <div className="detail-section" style={{ backgroundColor: 'var(--background)', padding: '20px', borderRadius: '12px', marginTop: '32px' }}>
                      <h4 style={{ fontWeight: 'bold', marginBottom: '8px' }}>About {selectedJob.company_name}</h4>
                      <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                        {selectedJob.employer_bio || 'No details provided by the employer.'}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--text-light)' }}>
                    <Briefcase size={48} style={{ marginBottom: '16px' }} />
                    <p style={{ fontSize: '16px', fontWeight: 'bold' }}>No job selected</p>
                    <p style={{ fontSize: '13px' }}>Select a job card from the list to view its full details.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: Candidate Applications View */}
        {currentTab === 'applications' && role === 'candidate' && (
          <div className="dashboard-container">
            <h2 className="dashboard-title">My Job Applications</h2>
            <p style={{ color: 'var(--text-muted)', marginBottom: '24px' }}>
              Track the status of applications you submitted to employers.
            </p>

            {candidateApps.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '48px', backgroundColor: 'var(--background)', borderRadius: '8px' }}>
                <FileText size={48} style={{ color: 'var(--text-light)', marginBottom: '12px' }} />
                <h3>No applications yet</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginTop: '6px' }}>
                  Explore jobs and apply to see your applications listed here.
                </p>
                <button className="btn btn-primary" style={{ marginTop: '16px' }} onClick={() => setCurrentTab('jobs')}>
                  Browse Jobs
                </button>
              </div>
            ) : (
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Job Info</th>
                      <th>Company</th>
                      <th>Category</th>
                      <th>Applied Date</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {candidateApps.map((app) => (
                      <tr key={app.id}>
                        <td>
                          <div style={{ fontWeight: '700' }}>{app.job_title}</div>
                          <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{app.job_location} ({app.job_type})</div>
                        </td>
                        <td>{app.company_name}</td>
                        <td>{app.job_category}</td>
                        <td>{new Date(app.applied_at).toLocaleDateString()}</td>
                        <td>
                          <span className={`badge badge-${app.status.toLowerCase()}`}>
                            {app.status}
                          </span>
                        </td>
                        <td>
                          <button 
                            className="btn btn-outline btn-sm"
                            onClick={() => {
                              alert(`Cover Letter submitted:\n\n${app.cover_letter || 'None provided.'}`);
                            }}
                          >
                            View Cover Letter
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: Candidate Resumes View */}
        {currentTab === 'resumes' && role === 'candidate' && (
          <div className="dashboard-container">
            <h2 className="dashboard-title">Resume Management</h2>
            <p style={{ color: 'var(--text-muted)', marginBottom: '24px' }}>
              Upload resumes so you can easily attach them when applying for jobs. Supported formats: PDF, DOC, DOCX, TXT.
            </p>

            <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: '32px' }}>
              {/* Upload form */}
              <div style={{ background: 'var(--background)', padding: '24px', borderRadius: '12px' }}>
                <h3 style={{ marginBottom: '16px' }}>Upload New Resume</h3>
                <form onSubmit={handleResumeUploadSubmit}>
                  <div className="upload-zone" onClick={() => fileInputRef.current?.click()}>
                    <UploadCloud size={32} />
                    <p style={{ fontWeight: '600' }}>Click to select a document file</p>
                    <p style={{ fontSize: '11px', color: 'var(--text-light)' }}>PDF, DOC, DOCX, TXT up to 5MB</p>
                    <input 
                      type="file" 
                      ref={fileInputRef} 
                      style={{ display: 'none' }}
                      accept=".pdf,.doc,.docx,.txt"
                    />
                  </div>
                  {uploadMessage && (
                    <div style={{ marginTop: '12px', fontSize: '13px', color: 'var(--primary)', fontWeight: 'bold' }}>
                      {uploadMessage}
                    </div>
                  )}
                  <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '16px' }}>
                    Upload Resume
                  </button>
                </form>
              </div>

              {/* Resume lists */}
              <div>
                <h3 style={{ marginBottom: '16px' }}>Your Saved Resumes</h3>
                {candidateResumes.length === 0 ? (
                  <div style={{ padding: '24px', textAlign: 'center', border: '1px solid var(--border)', borderRadius: '8px' }}>
                    No resumes uploaded yet.
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {candidateResumes.map((res) => (
                      <div key={res.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 18px', border: '1px solid var(--border)', borderRadius: '8px', background: 'white' }}>
                        <div>
                          <div style={{ fontWeight: 'bold', fontSize: '14px' }}>{res.file_name}</div>
                          <div style={{ fontSize: '11px', color: 'var(--text-light)' }}>
                            Uploaded on {new Date(res.uploaded_at).toLocaleDateString()}
                          </div>
                        </div>
                        <a 
                          href={getFileUrl(res.file_url)} 
                          target="_blank" 
                          rel="noopener noreferrer" 
                          className="btn btn-outline btn-sm"
                        >
                          Download / View ↗
                        </a>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: Employer Manage Listings */}
        {currentTab === 'manage-jobs' && role === 'employer' && (
          <div className="dashboard-container">
            <h2 className="dashboard-title">Manage Posted Jobs</h2>
            <p style={{ color: 'var(--text-muted)', marginBottom: '24px' }}>
              Here are the job listings you have posted. You can toggle statuses, review analytics or delete listings.
            </p>

            {jobs.filter(j => j.employer_id === user.id).length === 0 ? (
              <div style={{ textAlign: 'center', padding: '48px', backgroundColor: 'var(--background)', borderRadius: '8px' }}>
                <Briefcase size={48} style={{ color: 'var(--text-light)', marginBottom: '12px' }} />
                <h3>No jobs posted yet</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginTop: '6px' }}>
                  Get started by posting your first job description today.
                </p>
                <button className="btn btn-primary" style={{ marginTop: '16px' }} onClick={() => setCurrentTab('post-job')}>
                  Post a Job
                </button>
              </div>
            ) : (
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Job Title</th>
                      <th>Location / Type</th>
                      <th>Category</th>
                      <th>Views</th>
                      <th>Applications</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {jobs.filter(j => j.employer_id === user.id).map((job) => (
                      <tr key={job.id}>
                        <td><div style={{ fontWeight: '700' }}>{job.title}</div></td>
                        <td>{job.location} ({job.type})</td>
                        <td>{job.category}</td>
                        <td>{job.views_count}</td>
                        <td>{job.applications_count}</td>
                        <td>
                          <span className={`badge badge-${job.status.toLowerCase()}`}>
                            {job.status}
                          </span>
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: '8px' }}>
                            <button 
                              className="btn btn-outline btn-sm"
                              onClick={() => toggleJobStatus(job)}
                            >
                              Toggle {job.status === 'Open' ? 'Close' : 'Open'}
                            </button>
                            <button 
                              className="btn btn-danger btn-sm"
                              style={{ display: 'flex', gap: '4px', alignItems: 'center' }}
                              onClick={() => handleDeleteJob(job.id)}
                            >
                              <Trash2 size={12} /> Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* TAB 5: Employer Post a Job */}
        {currentTab === 'post-job' && role === 'employer' && (
          <div className="dashboard-container">
            <h2 className="dashboard-title">Post a New Job Opportunity</h2>
            <form onSubmit={handlePostJob} style={{ marginTop: '20px' }}>
              <div className="form-group">
                <label className="form-label">Job Title *</label>
                <input 
                  type="text" 
                  className="form-input" 
                  placeholder="e.g. Senior Backend Engineer"
                  value={newJobTitle}
                  onChange={(e) => setNewJobTitle(e.target.value)}
                  required
                />
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label className="form-label">Job Category *</label>
                  <select 
                    className="form-input"
                    value={newJobCategory}
                    onChange={(e) => setNewJobCategory(e.target.value)}
                  >
                    <option value="Engineering">Engineering</option>
                    <option value="Design">Design</option>
                    <option value="Product">Product</option>
                    <option value="Marketing">Marketing</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Job Type *</label>
                  <select 
                    className="form-input"
                    value={newJobType}
                    onChange={(e) => setNewJobType(e.target.value)}
                  >
                    <option value="Full-time">Full-time</option>
                    <option value="Part-time">Part-time</option>
                    <option value="Contract">Contract</option>
                    <option value="Internship">Internship</option>
                  </select>
                </div>
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label className="form-label">Experience Level *</label>
                  <select 
                    className="form-input"
                    value={newJobExp}
                    onChange={(e) => setNewJobExp(e.target.value)}
                  >
                    <option value="Entry">Entry Level</option>
                    <option value="Mid">Mid Level</option>
                    <option value="Senior">Senior Level</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Salary Range</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    placeholder="e.g. ₹12,00,000 - ₹18,00,000 or 12 - 18 LPA"
                    value={newJobSalary}
                    onChange={(e) => setNewJobSalary(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Location *</label>
                <input 
                  type="text" 
                  className="form-input" 
                  placeholder="e.g. London, UK (Hybrid) or Remote"
                  value={newJobLocation}
                  onChange={(e) => setNewJobLocation(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Job Description * (Supports multi-line)</label>
                <textarea 
                  className="form-input form-input-textarea" 
                  placeholder="Explain the role, projects, and daily tasks..."
                  value={newJobDesc}
                  onChange={(e) => setNewJobDesc(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Requirements (Supports multi-line)</label>
                <textarea 
                  className="form-input form-input-textarea" 
                  placeholder="Enter skills, qualifications, PhD, etc..."
                  value={newJobReq}
                  onChange={(e) => setNewJobReq(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Benefits & Perks (Supports multi-line)</label>
                <textarea 
                  className="form-input form-input-textarea" 
                  placeholder="Insurance, equity, gym budget, remote allowance..."
                  value={newJobBenefits}
                  onChange={(e) => setNewJobBenefits(e.target.value)}
                />
              </div>

              <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                Publish Listing
              </button>
            </form>
          </div>
        )}

        {/* TAB 6: Employer Received Applications */}
        {currentTab === 'applications' && role === 'employer' && (
          <div className="dashboard-container">
            <h2 className="dashboard-title">Received Applications</h2>
            <p style={{ color: 'var(--text-muted)', marginBottom: '24px' }}>
              Review candidates, read cover letters, open resumes, and advance their recruitment statuses.
            </p>

            {employerApps.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '48px', backgroundColor: 'var(--background)', borderRadius: '8px' }}>
                <Users size={48} style={{ color: 'var(--text-light)', marginBottom: '12px' }} />
                <h3>No applications received yet</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>
                  Wait for candidates to apply or share your active job listings on social networks.
                </p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                {employerApps.map((app) => (
                  <div 
                    key={app.id}
                    style={{
                      border: '1px solid var(--border)',
                      borderRadius: '12px',
                      padding: '24px',
                      background: 'white',
                      boxShadow: 'var(--shadow-sm)'
                    }}
                  >
                    {/* Header of application card */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px', borderBottom: '1px solid var(--border)', paddingBottom: '16px', marginBottom: '16px' }}>
                      <div>
                        <div style={{ fontSize: '18px', fontWeight: 'bold' }}>{app.candidate_name}</div>
                        <div style={{ color: 'var(--primary)', fontWeight: '600', fontSize: '13px' }}>
                          Applying for: <span style={{ textDecoration: 'underline' }}>{app.job_title}</span>
                        </div>
                        <div style={{ fontSize: '12px', color: 'var(--text-light)', marginTop: '4px' }}>
                          Submitted: {new Date(app.applied_at).toLocaleString()}
                        </div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <span className={`badge badge-${app.status.toLowerCase()}`} style={{ padding: '6px 12px' }}>
                          {app.status}
                        </span>
                      </div>
                    </div>

                    {/* Candidate Profiles */}
                    <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '16px' }}>
                      <div>
                        <div style={{ fontWeight: 'bold', fontSize: '13px', color: 'var(--text-muted)' }}>Contact Info</div>
                        <div style={{ fontSize: '13px', marginTop: '4px' }}>
                          📧 {app.candidate_email} <br />
                          📞 {app.candidate_phone || 'No phone provided'}
                        </div>
                      </div>

                      <div>
                        <div style={{ fontWeight: 'bold', fontSize: '13px', color: 'var(--text-muted)' }}>Candidate Skills</div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '6px' }}>
                          {app.candidate_skills ? app.candidate_skills.split(',').map((skill, sIdx) => (
                            <span key={sIdx} className="badge badge-pending" style={{ textTransform: 'none', fontSize: '10px' }}>
                              {skill.trim()}
                            </span>
                          )) : 'None listed'}
                        </div>
                      </div>
                    </div>

                    {/* Cover Letter */}
                    {app.cover_letter && (
                      <div style={{ backgroundColor: 'var(--background)', padding: '16px', borderRadius: '8px', marginBottom: '16px', fontSize: '13px' }}>
                        <div style={{ fontWeight: 'bold', marginBottom: '4px' }}>Cover Letter:</div>
                        <p style={{ whiteSpace: 'pre-line', color: 'var(--text-muted)' }}>{app.cover_letter}</p>
                      </div>
                    )}

                    {/* Footer Actions */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                      <a 
                        href={getFileUrl(app.resume_url)} 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        className="btn btn-outline"
                        style={{ display: 'flex', gap: '6px' }}
                      >
                        <FileText size={16} /> Open Resume PDF ↗
                      </a>

                      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                        <span style={{ fontSize: '12px', fontWeight: 'bold', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', marginRight: '4px' }}>
                          Update Status:
                        </span>
                        <button 
                          className="btn btn-outline btn-sm"
                          onClick={() => handleUpdateAppStatus(app.id, 'Reviewing')}
                          disabled={app.status === 'Reviewing'}
                        >
                          Reviewing
                        </button>
                        <button 
                          className="btn btn-secondary btn-sm"
                          onClick={() => handleUpdateAppStatus(app.id, 'Interviewing')}
                          disabled={app.status === 'Interviewing'}
                          style={{ backgroundColor: 'var(--info)' }}
                        >
                          Interview
                        </button>
                        <button 
                          className="btn btn-primary btn-sm"
                          style={{ backgroundColor: 'var(--success)' }}
                          onClick={() => handleUpdateAppStatus(app.id, 'Accepted')}
                          disabled={app.status === 'Accepted'}
                        >
                          Accept
                        </button>
                        <button 
                          className="btn btn-danger btn-sm"
                          onClick={() => handleUpdateAppStatus(app.id, 'Rejected')}
                          disabled={app.status === 'Rejected'}
                        >
                          Reject
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 7: Admin Panel Reporting statistics */}
        {currentTab === 'reports' && role === 'admin' && (
          <div className="dashboard-container">
            <h2 className="dashboard-title"><PieChart size={24} /> Admin Platform Reporting</h2>
            <p style={{ color: 'var(--text-muted)', marginBottom: '24px' }}>
              System-wide metrics and visual charts summarizing platform performance.
            </p>

            {statistics && statistics.summary ? (
              <div>
                {/* Stats Summary Cards */}
                <div className="stats-grid">
                  <div className="stat-card">
                    <div className="stat-icon-box stat-icon-blue"><Briefcase size={22} /></div>
                    <div className="stat-info">
                      <span className="stat-value">{statistics.summary?.totalJobs || 0}</span>
                      <span className="stat-label">Total Jobs Posted</span>
                    </div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-icon-box stat-icon-green"><CheckCircle2 size={22} /></div>
                    <div className="stat-info">
                      <span className="stat-value">{statistics.summary?.activeJobs || 0}</span>
                      <span className="stat-label">Active Open Jobs</span>
                    </div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-icon-box stat-icon-teal"><Users size={22} /></div>
                    <div className="stat-info">
                      <span className="stat-value">{statistics.summary?.totalCandidates || 0}</span>
                      <span className="stat-label">Registered Candidates</span>
                    </div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-icon-box stat-icon-orange"><FileText size={22} /></div>
                    <div className="stat-info">
                      <span className="stat-value">{statistics.summary?.totalApplications || 0}</span>
                      <span className="stat-label">Total Applications</span>
                    </div>
                  </div>
                </div>

                {/* CSS Bar charts */}
                <div className="charts-grid">
                  <div className="chart-card">
                    <div className="chart-title">
                      <span>Application Status Breakdown</span>
                      <TrendingUp size={16} style={{ color: 'var(--success)' }} />
                    </div>
                    <div className="chart-bar-container">
                      {(statistics.statusDistribution || []).map((dist, idx) => {
                        const totalApp = statistics.summary?.totalApplications || 0;
                        const pct = totalApp > 0
                          ? Math.round((dist.count / totalApp) * 100)
                          : 0;
                        let barClass = 'chart-bar-primary';
                        if (dist.status === 'Accepted') barClass = 'chart-bar-success';
                        if (dist.status === 'Rejected') barClass = 'chart-bar-danger';
                        if (dist.status === 'Interviewing') barClass = 'chart-bar-secondary';
                        if (dist.status === 'Pending') barClass = 'chart-bar-warning';

                        return (
                          <div key={idx} className="chart-bar-row">
                            <div className="chart-bar-label-row">
                              <span>{dist.status}</span>
                              <span>{dist.count} ({pct}%)</span>
                            </div>
                            <div className="chart-bar-outer">
                              <div className={`chart-bar-inner ${barClass}`} style={{ width: `${pct}%` }}></div>
                            </div>
                          </div>
                        );
                      })}
                      {(!statistics.statusDistribution || statistics.statusDistribution.length === 0) && (
                        <div style={{ textAlign: 'center', padding: '20px', color: 'var(--text-light)' }}>
                          No applications yet.
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="chart-card">
                    <div className="chart-title">
                      <span>Job Category Distribution</span>
                      <Building2 size={16} />
                    </div>
                    <div className="chart-bar-container">
                      {(statistics.categoryDistribution || []).map((dist, idx) => {
                        const totalJ = statistics.summary?.totalJobs || 0;
                        const pct = totalJ > 0
                          ? Math.round((dist.count / totalJ) * 100)
                          : 0;

                        return (
                          <div key={idx} className="chart-bar-row">
                            <div className="chart-bar-label-row">
                              <span>{dist.category}</span>
                              <span>{dist.count} ({pct}%)</span>
                            </div>
                            <div className="chart-bar-outer">
                              <div className="chart-bar-inner chart-bar-secondary" style={{ width: `${pct}%` }}></div>
                            </div>
                          </div>
                        );
                      })}
                      {(!statistics.categoryDistribution || statistics.categoryDistribution.length === 0) && (
                        <div style={{ textAlign: 'center', padding: '20px', color: 'var(--text-light)' }}>
                          No jobs posted yet.
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Recent Application Logs */}
                <h3 style={{ marginTop: '32px', marginBottom: '16px' }}>System Logs: Recent Applications</h3>
                <div className="table-wrapper">
                  <table>
                    <thead>
                      <tr>
                        <th>Time</th>
                        <th>Candidate</th>
                        <th>Applied For</th>
                        <th>Employer</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(statistics.recentApplications || []).map((app, idx) => (
                        <tr key={idx}>
                          <td>{new Date(app.applied_at).toLocaleString()}</td>
                          <td><strong>{app.candidate_name}</strong></td>
                          <td>{app.job_title}</td>
                          <td>{app.company_name}</td>
                          <td>
                            <span className={`badge badge-${(app.status || 'pending').toLowerCase()}`}>{app.status}</span>
                          </td>
                        </tr>
                      ))}
                      {(!statistics.recentApplications || statistics.recentApplications.length === 0) && (
                        <tr>
                          <td colSpan="5" style={{ textAlign: 'center' }}>No recent applications.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              <div>Loading statistics...</div>
            )}
          </div>
        )}

        {/* TAB 8: Admin User Management */}
        {currentTab === 'users' && role === 'admin' && (
          <div className="dashboard-container">
            <h2 className="dashboard-title"><Users size={24} /> Platform User Management</h2>
            <p style={{ color: 'var(--text-muted)', marginBottom: '24px' }}>
              View registered Candidates and Employers, and perform cleanups if needed.
            </p>

            <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: '32px' }}>
              {/* Candidates */}
              <div>
                <h3 style={{ borderBottom: '2px solid var(--border)', paddingBottom: '8px', marginBottom: '16px' }}>
                  Candidates ({adminUsers?.candidates?.length || 0})
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {(adminUsers?.candidates || []).map((cand) => (
                    <div key={cand.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px', border: '1px solid var(--border)', borderRadius: '8px', background: 'white' }}>
                      <div>
                        <div style={{ fontWeight: 'bold' }}>{cand.name}</div>
                        <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{cand.email}</div>
                        <div style={{ fontSize: '11px', color: 'var(--text-light)' }}>
                          Joined: {new Date(cand.created_at).toLocaleDateString()}
                        </div>
                      </div>
                      <button 
                        className="btn btn-danger btn-sm"
                        style={{ padding: '6px' }}
                        onClick={() => handleDeleteUser('candidate', cand.id)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Employers */}
              <div>
                <h3 style={{ borderBottom: '2px solid var(--border)', paddingBottom: '8px', marginBottom: '16px' }}>
                  Employers ({adminUsers?.employers?.length || 0})
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {(adminUsers?.employers || []).map((emp) => (
                    <div key={emp.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px', border: '1px solid var(--border)', borderRadius: '8px', background: 'white' }}>
                      <div>
                        <div style={{ fontWeight: 'bold' }}>{emp.name}</div>
                        <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{emp.company_name} ({emp.email})</div>
                        <div style={{ fontSize: '11px', color: 'var(--text-light)' }}>
                          Joined: {new Date(emp.created_at).toLocaleDateString()}
                        </div>
                      </div>
                      <button 
                        className="btn btn-danger btn-sm"
                        style={{ padding: '6px' }}
                        onClick={() => handleDeleteUser('employer', emp.id)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Modal: Job Application Modal */}
      {showApplyModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <button className="modal-close" onClick={() => setShowApplyModal(false)}>✕</button>
            <h2 style={{ fontSize: '22px', fontWeight: '800', marginBottom: '16px' }}>
              Apply for {applyJobTitle}
            </h2>

            <form onSubmit={handleApplySubmit}>
              {/* Select Resume */}
              <div className="form-group">
                <label className="form-label">Select Saved Resume *</label>
                {candidateResumes.length === 0 ? (
                  <div style={{ padding: '16px', border: '1px solid #fca5a5', backgroundColor: '#fef2f2', color: '#b91c1c', borderRadius: '8px', fontSize: '13px' }}>
                    ⚠️ You haven't uploaded any resumes yet. Go to the "My Resumes" tab to upload one first.
                  </div>
                ) : (
                  <select 
                    className="form-input"
                    value={selectedResumeId}
                    onChange={(e) => setSelectedResumeId(e.target.value)}
                    required
                  >
                    <option value="" disabled>-- Choose Resume --</option>
                    {candidateResumes.map((res) => (
                      <option key={res.id} value={res.id}>{res.file_name}</option>
                    ))}
                  </select>
                )}
              </div>

              {/* Cover Letter */}
              <div className="form-group">
                <label className="form-label">Cover Letter / Pitch</label>
                <textarea 
                  className="form-input form-input-textarea"
                  placeholder="Explain why you are a great fit for this job..."
                  value={coverLetter}
                  onChange={(e) => setCoverLetter(e.target.value)}
                  style={{ minHeight: '150px' }}
                />
              </div>

              <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
                <button 
                  type="button" 
                  className="btn btn-outline" 
                  style={{ flex: 1 }}
                  onClick={() => setShowApplyModal(false)}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="btn btn-primary" 
                  style={{ flex: 1 }}
                  disabled={candidateResumes.length === 0}
                >
                  Submit Application
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Auth Modal */}
      {showAuthModal && (
        <div className="modal-overlay">
          <div className="auth-panel">
            <button className="modal-close" onClick={() => setShowAuthModal(false)} style={{ top: '16px', right: '16px' }}>✕</button>
            
            <div className="auth-tabs">
              <div 
                className={`auth-tab ${authMode === 'login' ? 'active' : ''}`}
                onClick={() => setAuthMode('login')}
              >
                Sign In
              </div>
              <div 
                className={`auth-tab ${authMode === 'register' ? 'active' : ''}`}
                onClick={() => setAuthMode('register')}
              >
                Create Account
              </div>
            </div>

            {authMode === 'login' ? (
              <form onSubmit={handleLogin}>
                <div className="form-group">
                  <label className="form-label">Email Address</label>
                  <input 
                    type="email" 
                    className="form-input" 
                    placeholder="you@example.com"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Password</label>
                  <input 
                    type="password" 
                    className="form-input" 
                    placeholder="••••••••"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    required
                  />
                </div>
                <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '12px' }}>
                  Sign In
                </button>
              </form>
            ) : (
              <div>
                {/* Select candidate or employer registration */}
                <div style={{ display: 'flex', gap: '8px', marginBottom: '20px' }}>
                  <button 
                    className={`btn ${authRole === 'candidate' ? 'btn-primary' : 'btn-outline'}`}
                    style={{ flex: 1, padding: '8px' }}
                    onClick={() => setAuthRole('candidate')}
                  >
                    As Candidate
                  </button>
                  <button 
                    className={`btn ${authRole === 'employer' ? 'btn-primary' : 'btn-outline'}`}
                    style={{ flex: 1, padding: '8px' }}
                    onClick={() => setAuthRole('employer')}
                  >
                    As Employer
                  </button>
                </div>

                <form onSubmit={handleRegister}>
                  {authRole === 'candidate' ? (
                    <>
                      <div className="form-group">
                        <label className="form-label">Full Name *</label>
                        <input type="text" className="form-input" value={candName} onChange={e => setCandName(e.target.value)} required />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Email *</label>
                        <input type="email" className="form-input" value={candEmail} onChange={e => setCandEmail(e.target.value)} required />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Password *</label>
                        <input type="password" className="form-input" value={candPassword} onChange={e => setCandPassword(e.target.value)} required />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Headline / Title</label>
                        <input type="text" className="form-input" placeholder="e.g. Senior Frontend Dev" value={candTitle} onChange={e => setCandTitle(e.target.value)} />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Skills (comma-separated)</label>
                        <input type="text" className="form-input" placeholder="React, Python, SQL" value={candSkills} onChange={e => setCandSkills(e.target.value)} />
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="form-group">
                        <label className="form-label">Full Name *</label>
                        <input type="text" className="form-input" value={empName} onChange={e => setEmpName(e.target.value)} required />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Company Email *</label>
                        <input type="email" className="form-input" value={empEmail} onChange={e => setEmpEmail(e.target.value)} required />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Password *</label>
                        <input type="password" className="form-input" value={empPassword} onChange={e => setEmpPassword(e.target.value)} required />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Company Name *</label>
                        <input type="text" className="form-input" value={empCompanyName} onChange={e => setEmpCompanyName(e.target.value)} required />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Company Website</label>
                        <input type="url" className="form-input" placeholder="https://" value={empWebsite} onChange={e => setEmpWebsite(e.target.value)} />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Company Logo URL</label>
                        <input type="text" className="form-input" placeholder="https://..." value={empLogo} onChange={e => setEmpLogo(e.target.value)} />
                      </div>
                    </>
                  )}
                  <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '16px' }}>
                    Create Account & Log In
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      )}
      
      {/* Footer */}
      <footer style={{ marginTop: 'auto', borderTop: '1px solid var(--border)', padding: '24px 0', textAlign: 'center', fontSize: '13px', color: 'var(--text-light)', backgroundColor: 'white' }}>
        <div className="container">
          <p>© {new Date().getFullYear()} CareerFlow Job Board Platform. Powered by React, Express, and SQLite.</p>
        </div>
      </footer>
    </div>
  );
}

export default App;
