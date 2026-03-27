import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { mentorshipAPI, sessionAPI, profileAPI } from '../api/apiService';
import DashboardLayout from '../components/layout/DashboardLayout';
import DashboardHeader from '../components/layout/DashboardHeader';
import InfoCard from '../components/layout/InfoCard';
import ProfileCard from '../components/layout/ProfileCard';
import '../styles/studentDashboard.css';

export default function StudentDashboard() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [requests, setRequests] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('profile');
  const [currentUser, setCurrentUser] = useState(user);
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    department: '',
    phone: '',
    year_of_passing: '',
    area_of_interest: '',
    specialization: '',
    linkedin_url: '',
    resume_url: ''
  });
  const [formErrors, setFormErrors] = useState({});
  const [resumeFileName, setResumeFileName] = useState('');
  const [resumeFile, setResumeFile] = useState(null);

  const getProfileCacheKey = (userId) => `studentProfile:${userId}`;

  const readCachedProfile = (userId) => {
    if (!userId) return null;
    try {
      const raw = localStorage.getItem(getProfileCacheKey(userId));
      return raw ? JSON.parse(raw) : null;
    } catch (err) {
      return null;
    }
  };

  const writeCachedProfile = (userId, profile) => {
    if (!userId || !profile) return;
    try {
      localStorage.setItem(getProfileCacheKey(userId), JSON.stringify(profile));
    } catch (err) {
      // Ignore storage errors.
    }
  };

  const mergeProfileFields = (cachedProfile, serverProfile) => {
    if (!cachedProfile) return serverProfile;
    const merged = { ...cachedProfile };
    Object.entries(serverProfile || {}).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        merged[key] = value;
      }
    });
    return merged;
  };

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    setCurrentUser(user);
    fetchData();
  }, [user, navigate]);

  useEffect(() => {
    if (!currentUser) return;
    const nextFormData = {
      name: currentUser?.name || '',
      email: currentUser?.email || '',
      department: currentUser?.Profile?.department || '',
      phone: currentUser?.Profile?.phone || '',
      year_of_passing: currentUser?.Profile?.year_of_passing || '',
      area_of_interest: currentUser?.Profile?.area_of_interest || '',
      specialization: currentUser?.Profile?.specialization || '',
      linkedin_url: currentUser?.Profile?.linkedin_url || '',
      resume_url: currentUser?.Profile?.resume_url || ''
    };
    setFormData(nextFormData);
    setResumeFileName(getResumeLabel(nextFormData.resume_url));
    setResumeFile(null);
  }, [currentUser]);

  const getResumeLabel = (resumeUrl) => {
    if (!resumeUrl) return '';
    if (resumeUrl.startsWith('data:application/pdf')) return 'Uploaded resume.pdf';
    try {
      const url = new URL(resumeUrl);
      const fileName = url.pathname.split('/').pop();
      return fileName || 'Uploaded resume';
    } catch (err) {
      const fileName = resumeUrl.split('/').pop();
      return fileName || 'Uploaded resume';
    }
  };

  const fetchData = async () => {
    try {
      setLoading(true);
      const [reqRes, sessionsRes, profileRes] = await Promise.all([
        mentorshipAPI.getStudentRequests(),
        sessionAPI.getSessions(),
        profileAPI.getProfile()
      ]);
      setRequests(reqRes.data.requests || []);
      setSessions(sessionsRes.data.sessions || []);
      let mergedUser = profileRes.data.user;
      const cachedProfile = readCachedProfile(profileRes.data.user?.id);
      if (cachedProfile) {
        mergedUser = {
          ...profileRes.data.user,
          Profile: mergeProfileFields(cachedProfile, profileRes.data.user?.Profile || {})
        };
      }
      if (mergedUser?.id && mergedUser?.Profile) {
        writeCachedProfile(mergedUser.id, mergedUser.Profile);
      }
      setCurrentUser(mergedUser);
    } catch (err) {
      console.error('Error fetching data:', err);
      const cachedProfile = readCachedProfile(user?.id);
      if (cachedProfile && user) {
        setCurrentUser({ ...user, Profile: cachedProfile });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    if (formErrors[name]) {
      setFormErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleResumeChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    if (!isPdf) {
      setFormErrors(prev => ({
        ...prev,
        resume_url: 'Resume must be a PDF file.'
      }));
      e.target.value = '';
      return;
    }

    setResumeFile(file);
    setResumeFileName(file.name);
    setFormData(prev => ({
      ...prev,
      resume_url: file.name
    }));
    setFormErrors(prev => ({ ...prev, resume_url: '' }));
  };

  const validateForm = () => {
    const errors = {};
    if (formData.phone && !/^\d+$/.test(formData.phone.trim())) {
      errors.phone = 'Phone must contain only numbers.';
    }
    if (formData.linkedin_url) {
      try {
        const parsed = new URL(formData.linkedin_url);
        if (!['http:', 'https:'].includes(parsed.protocol)) {
          errors.linkedin_url = 'LinkedIn URL must start with http or https.';
        }
      } catch (err) {
        errors.linkedin_url = 'LinkedIn URL must be a valid URL.';
      }
    }
    if (resumeFileName && !resumeFileName.toLowerCase().endsWith('.pdf')) {
      errors.resume_url = 'Resume must be a PDF file.';
    }
    return errors;
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const errors = validateForm();
    setFormErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setSaving(true);
    try {
      const updateData = {
        department: formData.department,
        phone: formData.phone,
        year_of_passing: formData.year_of_passing,
        area_of_interest: formData.area_of_interest,
        specialization: formData.specialization,
        linkedin_url: formData.linkedin_url,
        resume_url: resumeFile ? resumeFile.name : formData.resume_url
      };

      const res = await profileAPI.updateProfile(updateData);
      if (res.data?.success) {
        if (res.data.user?.id && res.data.user?.Profile) {
          writeCachedProfile(res.data.user.id, res.data.user.Profile);
        }
        setCurrentUser(res.data.user);
        setIsEditing(false);
        setFormErrors({});
      } else {
        alert('Profile update failed. Please try again.');
      }
    } catch (err) {
      console.error('Error updating profile:', err);
      alert('Error updating profile: ' + (err.response?.data?.message || err.message));
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    if (!currentUser) return;
    setFormData({
      name: currentUser?.name || '',
      email: currentUser?.email || '',
      department: currentUser?.Profile?.department || '',
      phone: currentUser?.Profile?.phone || '',
      year_of_passing: currentUser?.Profile?.year_of_passing || '',
      area_of_interest: currentUser?.Profile?.area_of_interest || '',
      specialization: currentUser?.Profile?.specialization || '',
      linkedin_url: currentUser?.Profile?.linkedin_url || '',
      resume_url: currentUser?.Profile?.resume_url || ''
    });
    setResumeFileName(getResumeLabel(currentUser?.Profile?.resume_url || ''));
    setResumeFile(null);
    setFormErrors({});
    setIsEditing(false);
  };

  const profileCompletion = (() => {
    const profileFields = [
      currentUser?.Profile?.department,
      currentUser?.Profile?.phone,
      currentUser?.Profile?.year_of_passing,
      currentUser?.Profile?.area_of_interest,
      currentUser?.Profile?.specialization,
      currentUser?.Profile?.linkedin_url,
      currentUser?.Profile?.resume_url
    ];
    const completed = profileFields.filter((item) => item && String(item).trim() !== '').length;
    return Math.round((completed / profileFields.length) * 100);
  })();

  const RequestCard = ({ request }) => (
    <div className="sd-card" style={{
      borderRadius: '16px',
      padding: '1.5rem',
      transition: 'all 0.3s ease'
    }}
    onMouseEnter={(e) => {
      e.currentTarget.style.transform = 'translateX(4px)';
      e.currentTarget.style.boxShadow = '0 8px 25px rgba(0,0,0,0.12)';
    }}
    onMouseLeave={(e) => {
      e.currentTarget.style.transform = 'translateX(0)';
      e.currentTarget.style.boxShadow = '0 4px 15px rgba(0,0,0,0.08)';
    }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '1rem' }}>
        <div>
          <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1.1rem' }}>{request.alumni?.name}</h3>
          <p style={{ margin: 0, fontSize: '0.9rem' }}>{request.alumni?.Profile?.company}</p>
        </div>
        <span style={{
          display: 'inline-block',
          padding: '0.4rem 0.8rem',
          borderRadius: '8px',
          fontSize: '0.8rem',
          fontWeight: '600',
          background: request.status === 'accepted' ? '#dcfce7' : request.status === 'rejected' ? '#fee2e2' : '#fef3c7',
          color: request.status === 'accepted' ? '#15803d' : request.status === 'rejected' ? '#991b1b' : '#92400e'
        }}>
          {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
        </span>
      </div>
      <p style={{ margin: '0.5rem 0 1rem 0', fontSize: '0.9rem' }}>
        📅 Requested: {new Date(request.created_at).toLocaleDateString()}
      </p>
      {request.status === 'accepted' && (
        <button 
          onClick={() => navigate(`/schedule-session/${request.id}`)}
          className="sd-button-primary"
          onMouseEnter={(e) => {
            e.target.style.transform = 'translateY(-2px)';
            e.target.style.boxShadow = '0 8px 20px rgba(102, 126, 234, 0.3)';
          }}
          onMouseLeave={(e) => {
            e.target.style.transform = 'translateY(0)';
            e.target.style.boxShadow = 'none';
          }}
        >
          📅 Schedule Session
        </button>
      )}
    </div>
  );

  const SessionCard = ({ session }) => (
    <div className="sd-card" style={{
      borderRadius: '16px',
      padding: '1.5rem',
      transition: 'all 0.3s ease'
    }}
    onMouseEnter={(e) => {
      e.currentTarget.style.transform = 'translateX(4px)';
      e.currentTarget.style.boxShadow = '0 8px 25px rgba(0,0,0,0.12)';
    }}
    onMouseLeave={(e) => {
      e.currentTarget.style.transform = 'translateX(0)';
      e.currentTarget.style.boxShadow = '0 4px 15px rgba(0,0,0,0.08)';
    }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '1rem' }}>
        <div>
          <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1.1rem' }}>
            Session with {session.mentor?.name}
          </h3>
          <p style={{ margin: 0, fontSize: '0.9rem' }}>
            {new Date(session.scheduled_date).toLocaleDateString()} at {session.scheduled_time}
          </p>
        </div>
        <span style={{
          display: 'inline-block',
          padding: '0.4rem 0.8rem',
          borderRadius: '8px',
          fontSize: '0.8rem',
          fontWeight: '600',
          background: session.status === 'completed' ? '#dcfce7' : session.status === 'cancelled' ? '#fee2e2' : '#fef3c7',
          color: session.status === 'completed' ? '#15803d' : session.status === 'cancelled' ? '#991b1b' : '#92400e'
        }}>
          {session.status.charAt(0).toUpperCase() + session.status.slice(1)}
        </span>
      </div>
      <p style={{ margin: '0.5rem 0 1rem 0', fontSize: '0.9rem' }}>
        📍 {session.topic || 'General Discussion'}
      </p>
      <button 
        onClick={() => navigate(`/session/${session.id}`)}
        className="sd-button-primary"
        onMouseEnter={(e) => {
          e.target.style.transform = 'translateY(-2px)';
          e.target.style.boxShadow = '0 8px 20px rgba(102, 126, 234, 0.3)';
        }}
        onMouseLeave={(e) => {
          e.target.style.transform = 'translateY(0)';
          e.target.style.boxShadow = 'none';
        }}
      >
        View Details →
      </button>
    </div>
  );

  return (
    <DashboardLayout title="Student Dashboard" user={currentUser || user} onLogout={handleLogout}>
      <div className="student-dashboard" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>

      <DashboardHeader
        icon="📚"
        title="Student Dashboard"
        subtitle="Welcome back,"
        userName={`${currentUser?.name || ''}!`}
        actionLabel="🚪 Logout"
        onAction={handleLogout}
      />

      <main style={{ maxWidth: '1200px', margin: '0 auto', width: '100%', padding: '0 1rem', flex: 1, marginBottom: '2rem' }}>
        <section className="layout-card-grid" style={{ marginBottom: '1.5rem' }}>
          <InfoCard icon="📬" title="Mentorship Requests" value={requests.length} subtitle="Requests you have sent" />
          <InfoCard icon="📅" title="Sessions" value={sessions.length} subtitle="Scheduled mentoring sessions" />
          <InfoCard icon="✅" title="Profile Completion" value={`${profileCompletion}%`} subtitle="Keep your profile updated" />
        </section>

        <ProfileCard title="Student Snapshot" style={{ marginBottom: '1.5rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.8rem' }}>
            <div className="sd-section-card" style={{ padding: '0.85rem', borderRadius: '12px' }}><strong>Name:</strong> {currentUser?.name || '-'}</div>
            <div className="sd-section-card" style={{ padding: '0.85rem', borderRadius: '12px' }}><strong>Role:</strong> Student</div>
            <div className="sd-section-card" style={{ padding: '0.85rem', borderRadius: '12px' }}><strong>Department:</strong> {currentUser?.Profile?.department || '-'}</div>
            <div className="sd-section-card" style={{ padding: '0.85rem', borderRadius: '12px' }}><strong>Area of Interest:</strong> {currentUser?.Profile?.area_of_interest || '-'}</div>
          </div>
        </ProfileCard>

        {/* Tabs Navigation */}
        <div className="sd-tabs" style={{
          borderRadius: '16px',
          marginBottom: '2rem',
          padding: '0 1rem',
          display: 'flex'
        }}>
          {['profile', 'sessions', 'requests'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`sd-tab ${activeTab === tab ? 'sd-tab-active' : ''}`}
            >
              {tab === 'requests' && '📬 Pending Request'}
              {tab === 'sessions' && '📅 Session'}
              {tab === 'profile' && '👤 My Profile'}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        {activeTab === 'requests' && (
          <div>
            {loading ? (
              <div style={{ textAlign: 'center', padding: '3rem 1rem' }}>
                <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>⏳</div>
                <p style={{ color: '#999', fontSize: '1.1rem' }}>Loading your requests...</p>
              </div>
            ) : requests.length === 0 ? (
              <div className="sd-card sd-empty" style={{
                borderRadius: '16px',
                padding: '3rem 1rem',
                textAlign: 'center'
              }}>
                <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🔍</div>
                <p style={{ color: '#999', marginBottom: '1.5rem', fontSize: '1.1rem' }}>
                  You haven't sent any mentorship requests yet.
                </p>
                <button 
                  onClick={() => navigate('/student/alumni')}
                  className="sd-button-primary"
                >
                  Browse Alumni →
                </button>
              </div>
            ) : (
              <div style={{ display: 'grid', gap: '1.5rem' }}>
                {requests.map(request => (
                  <RequestCard key={request.id} request={request} />
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'sessions' && (
          <div>
            {loading ? (
              <div style={{ textAlign: 'center', padding: '3rem 1rem' }}>
                <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>⏳</div>
                <p style={{ color: '#999', fontSize: '1.1rem' }}>Loading your sessions...</p>
              </div>
            ) : sessions.length === 0 ? (
              <div className="sd-card sd-empty" style={{
                borderRadius: '16px',
                padding: '3rem 1rem',
                textAlign: 'center'
              }}>
                <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🗓️</div>
                <p style={{ color: '#999', marginBottom: '1.5rem', fontSize: '1.1rem' }}>
                  You haven't scheduled any sessions yet.
                </p>
                <button 
                  onClick={() => setActiveTab('requests')}
                  className="sd-button-primary"
                >
                  Go to Requests →
                </button>
              </div>
            ) : (
              <div style={{ display: 'grid', gap: '1.5rem' }}>
                {sessions.map(session => (
                  <SessionCard key={session.id} session={session} />
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'profile' && (
          <div>
            {/* Student Details Card */}
            <div className="sd-profile-card" style={{
              borderRadius: '16px',
              padding: '2rem'
            }}>
              {/* Header with Avatar */}
              <div style={{ display: 'flex', alignItems: 'center', marginBottom: '2rem', paddingBottom: '2rem', borderBottom: '2px solid #e5e7eb' }}>
                <div style={{
                  width: '100px',
                  height: '100px',
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'white',
                  fontSize: '3rem',
                  marginRight: '2rem',
                  boxShadow: '0 4px 15px rgba(102, 126, 234, 0.3)'
                }}>
                  {currentUser?.name?.[0] || '?'}
                </div>
                <div>
                  <h2 style={{ margin: 0, fontSize: '2rem', color: '#1a1a1a', marginBottom: '0.5rem' }}>{currentUser?.name}</h2>
                  <p style={{ margin: 0, color: '#667eea', fontWeight: '600', fontSize: '1rem' }}>📚 Student</p>
                </div>
              </div>

              {isEditing ? (
                <form onSubmit={handleSave}>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '2rem' }}>
                    {/* Personal */}
                    <div className="sd-section-card" style={{ borderRadius: '12px', padding: '1.5rem' }}>
                      <h3 className="sd-section-title" style={{ margin: '0 0 1rem 0' }}>📋 Personal</h3>

                      <div style={{ marginBottom: '1.5rem' }}>
                        <label style={{ display: 'block', color: '#666', fontSize: '0.85rem', fontWeight: '600', marginBottom: '0.3rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Full Name</label>
                        <input
                          type="text"
                          name="name"
                          value={formData.name}
                          disabled
                          style={{ width: '100%', padding: '0.75rem', background: '#f3f4f6', border: '1px solid #e5e7eb', borderRadius: '8px', color: '#6b7280' }}
                        />
                      </div>

                      <div style={{ marginBottom: '1.5rem' }}>
                        <label style={{ display: 'block', color: '#666', fontSize: '0.85rem', fontWeight: '600', marginBottom: '0.3rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Email</label>
                        <input
                          type="email"
                          name="email"
                          value={formData.email}
                          disabled
                          style={{ width: '100%', padding: '0.75rem', background: '#f3f4f6', border: '1px solid #e5e7eb', borderRadius: '8px', color: '#6b7280' }}
                        />
                      </div>

                      <div>
                        <label style={{ display: 'block', color: '#666', fontSize: '0.85rem', fontWeight: '600', marginBottom: '0.3rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Department</label>
                        <input
                          type="text"
                          name="department"
                          value={formData.department}
                          onChange={handleInputChange}
                          style={{ width: '100%', padding: '0.75rem', border: '1px solid #d1d5db', borderRadius: '8px' }}
                        />
                      </div>
                    </div>

                    {/* Academic */}
                    <div className="sd-section-card" style={{ borderRadius: '12px', padding: '1.5rem' }}>
                      <h3 className="sd-section-title" style={{ margin: '0 0 1rem 0' }}>🎓 Academic</h3>

                      <div style={{ marginBottom: '1.5rem' }}>
                        <label style={{ display: 'block', color: '#666', fontSize: '0.85rem', fontWeight: '600', marginBottom: '0.3rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Year of Passing</label>
                        <input
                          type="text"
                          name="year_of_passing"
                          inputMode="numeric"
                          value={formData.year_of_passing}
                          onChange={handleInputChange}
                          style={{ width: '100%', padding: '0.75rem', border: '1px solid #d1d5db', borderRadius: '8px' }}
                        />
                      </div>

                      <div style={{ marginBottom: '1.5rem' }}>
                        <label style={{ display: 'block', color: '#666', fontSize: '0.85rem', fontWeight: '600', marginBottom: '0.3rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Area of Interest</label>
                        <input
                          type="text"
                          name="area_of_interest"
                          value={formData.area_of_interest}
                          onChange={handleInputChange}
                          style={{ width: '100%', padding: '0.75rem', border: '1px solid #d1d5db', borderRadius: '8px' }}
                        />
                      </div>

                      <div>
                        <label style={{ display: 'block', color: '#666', fontSize: '0.85rem', fontWeight: '600', marginBottom: '0.3rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Specialization</label>
                        <input
                          type="text"
                          name="specialization"
                          value={formData.specialization}
                          onChange={handleInputChange}
                          style={{ width: '100%', padding: '0.75rem', border: '1px solid #d1d5db', borderRadius: '8px' }}
                        />
                      </div>
                    </div>

                    {/* Professional */}
                    <div className="sd-section-card" style={{ borderRadius: '12px', padding: '1.5rem' }}>
                      <h3 className="sd-section-title" style={{ margin: '0 0 1rem 0' }}>💼 Professional</h3>

                      <div style={{ marginBottom: '1.5rem' }}>
                        <label style={{ display: 'block', color: '#666', fontSize: '0.85rem', fontWeight: '600', marginBottom: '0.3rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>LinkedIn URL</label>
                        <input
                          type="url"
                          name="linkedin_url"
                          value={formData.linkedin_url}
                          onChange={handleInputChange}
                          placeholder="https://linkedin.com/in/yourprofile"
                          style={{ width: '100%', padding: '0.75rem', border: `1px solid ${formErrors.linkedin_url ? '#ef4444' : '#d1d5db'}`, borderRadius: '8px' }}
                        />
                        {formErrors.linkedin_url && (
                          <p style={{ margin: '0.5rem 0 0 0', color: '#ef4444', fontSize: '0.85rem' }}>{formErrors.linkedin_url}</p>
                        )}
                      </div>

                      <div style={{ marginBottom: '1.5rem' }}>
                        <label style={{ display: 'block', color: '#666', fontSize: '0.85rem', fontWeight: '600', marginBottom: '0.3rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Resume Upload (PDF only)</label>
                        <input
                          type="file"
                          accept="application/pdf,.pdf"
                          onChange={handleResumeChange}
                          style={{ width: '100%', padding: '0.65rem', border: `1px solid ${formErrors.resume_url ? '#ef4444' : '#d1d5db'}`, borderRadius: '8px', background: 'white' }}
                        />
                        {resumeFileName && (
                          <p style={{ margin: '0.5rem 0 0 0', color: '#6b7280', fontSize: '0.85rem' }}>Selected: {resumeFileName}</p>
                        )}
                        {formErrors.resume_url && (
                          <p style={{ margin: '0.5rem 0 0 0', color: '#ef4444', fontSize: '0.85rem' }}>{formErrors.resume_url}</p>
                        )}
                      </div>

                      <div>
                        <label style={{ display: 'block', color: '#666', fontSize: '0.85rem', fontWeight: '600', marginBottom: '0.3rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Phone</label>
                        <input
                          type="text"
                          name="phone"
                          value={formData.phone}
                          onChange={handleInputChange}
                          inputMode="numeric"
                          style={{ width: '100%', padding: '0.75rem', border: `1px solid ${formErrors.phone ? '#ef4444' : '#d1d5db'}`, borderRadius: '8px' }}
                        />
                        {formErrors.phone && (
                          <p style={{ margin: '0.5rem 0 0 0', color: '#ef4444', fontSize: '0.85rem' }}>{formErrors.phone}</p>
                        )}
                      </div>
                    </div>
                  </div>

                  <div style={{ marginTop: '2rem', paddingTop: '2rem', borderTop: '2px solid #e5e7eb', display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                    <button
                      type="submit"
                      disabled={saving}
                      className="sd-button-primary"
                    >
                      {saving ? 'Saving...' : 'Save Profile'}
                    </button>
                    <button
                      type="button"
                      onClick={handleCancel}
                      className="sd-button-ghost"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '2rem' }}>
                    {/* Personal */}
                    <div className="sd-section-card" style={{ borderRadius: '12px', padding: '1.5rem' }}>
                      <h3 className="sd-section-title" style={{ margin: '0 0 1rem 0' }}>📋 Personal</h3>

                      <div style={{ marginBottom: '1.5rem' }}>
                        <label style={{ display: 'block', color: '#666', fontSize: '0.85rem', fontWeight: '600', marginBottom: '0.3rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Full Name</label>
                        <p style={{ margin: 0, color: '#1a1a1a', fontSize: '1rem', fontWeight: '500', padding: '0.75rem', background: 'white', borderRadius: '8px', border: '1px solid #e5e7eb' }}>{currentUser?.name || 'N/A'}</p>
                      </div>

                      <div style={{ marginBottom: '1.5rem' }}>
                        <label style={{ display: 'block', color: '#666', fontSize: '0.85rem', fontWeight: '600', marginBottom: '0.3rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Email</label>
                        <p style={{ margin: 0, color: '#1a1a1a', fontSize: '1rem', fontWeight: '500', padding: '0.75rem', background: 'white', borderRadius: '8px', border: '1px solid #e5e7eb' }}>{currentUser?.email || 'N/A'}</p>
                      </div>

                      <div>
                        <label style={{ display: 'block', color: '#666', fontSize: '0.85rem', fontWeight: '600', marginBottom: '0.3rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Department</label>
                        <p style={{ margin: 0, color: '#1a1a1a', fontSize: '1rem', fontWeight: '500', padding: '0.75rem', background: 'white', borderRadius: '8px', border: '1px solid #e5e7eb' }}>{currentUser?.Profile?.department || 'N/A'}</p>
                      </div>
                    </div>

                    {/* Academic */}
                    <div className="sd-section-card" style={{ borderRadius: '12px', padding: '1.5rem' }}>
                      <h3 className="sd-section-title" style={{ margin: '0 0 1rem 0' }}>🎓 Academic</h3>

                      <div style={{ marginBottom: '1.5rem' }}>
                        <label style={{ display: 'block', color: '#666', fontSize: '0.85rem', fontWeight: '600', marginBottom: '0.3rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Year of Passing</label>
                        <p style={{ margin: 0, color: '#1a1a1a', fontSize: '1rem', fontWeight: '500', padding: '0.75rem', background: 'white', borderRadius: '8px', border: '1px solid #e5e7eb' }}>{currentUser?.Profile?.year_of_passing || 'N/A'}</p>
                      </div>

                      <div style={{ marginBottom: '1.5rem' }}>
                        <label style={{ display: 'block', color: '#666', fontSize: '0.85rem', fontWeight: '600', marginBottom: '0.3rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Area of Interest</label>
                        <p style={{ margin: 0, color: '#1a1a1a', fontSize: '1rem', fontWeight: '500', padding: '0.75rem', background: 'white', borderRadius: '8px', border: '1px solid #e5e7eb' }}>{currentUser?.Profile?.area_of_interest || 'N/A'}</p>
                      </div>

                      <div>
                        <label style={{ display: 'block', color: '#666', fontSize: '0.85rem', fontWeight: '600', marginBottom: '0.3rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Specialization</label>
                        <p style={{ margin: 0, color: '#1a1a1a', fontSize: '1rem', fontWeight: '500', padding: '0.75rem', background: 'white', borderRadius: '8px', border: '1px solid #e5e7eb' }}>{currentUser?.Profile?.specialization || 'N/A'}</p>
                      </div>
                    </div>

                    {/* Professional */}
                    <div className="sd-section-card" style={{ borderRadius: '12px', padding: '1.5rem' }}>
                      <h3 className="sd-section-title" style={{ margin: '0 0 1rem 0' }}>💼 Professional</h3>

                      <div style={{ marginBottom: '1.5rem' }}>
                        <label style={{ display: 'block', color: '#666', fontSize: '0.85rem', fontWeight: '600', marginBottom: '0.3rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>LinkedIn</label>
                        {currentUser?.Profile?.linkedin_url ? (
                          <a
                            href={currentUser.Profile.linkedin_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{
                              display: 'block',
                              color: '#667eea',
                              fontSize: '1rem',
                              fontWeight: '500',
                              padding: '0.75rem',
                              background: 'white',
                              borderRadius: '8px',
                              textDecoration: 'none',
                              wordBreak: 'break-all',
                              border: '1px solid #e5e7eb'
                            }}
                          >
                            {currentUser.Profile.linkedin_url.replace('https://', '')}
                          </a>
                        ) : (
                          <p style={{ margin: 0, color: '#1a1a1a', fontSize: '1rem', fontWeight: '500', padding: '0.75rem', background: 'white', borderRadius: '8px', border: '1px solid #e5e7eb' }}>Not provided</p>
                        )}
                      </div>

                      <div style={{ marginBottom: '1.5rem' }}>
                        <label style={{ display: 'block', color: '#666', fontSize: '0.85rem', fontWeight: '600', marginBottom: '0.3rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Resume</label>
                        {currentUser?.Profile?.resume_url ? (
                          <a
                            href={currentUser.Profile.resume_url}
                            download={resumeFileName || 'resume.pdf'}
                            style={{
                              display: 'inline-block',
                              color: 'white',
                              fontSize: '0.9rem',
                              fontWeight: '500',
                              padding: '0.75rem 1.2rem',
                              background: '#667eea',
                              borderRadius: '8px',
                              textDecoration: 'none',
                              transition: 'all 0.3s',
                              cursor: 'pointer'
                            }}
                            onMouseEnter={(e) => {
                              e.target.style.background = '#764ba2';
                              e.target.style.transform = 'translateY(-2px)';
                            }}
                            onMouseLeave={(e) => {
                              e.target.style.background = '#667eea';
                              e.target.style.transform = 'translateY(0)';
                            }}
                          >
                            📄 Download Resume
                          </a>
                        ) : (
                          <p style={{ margin: 0, color: '#999', fontSize: '1rem', fontWeight: '500', padding: '0.75rem', background: 'white', borderRadius: '8px', border: '1px solid #e5e7eb' }}>Not uploaded</p>
                        )}
                      </div>

                      <div>
                        <label style={{ display: 'block', color: '#666', fontSize: '0.85rem', fontWeight: '600', marginBottom: '0.3rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Phone</label>
                        <p style={{ margin: 0, color: '#1a1a1a', fontSize: '1rem', fontWeight: '500', padding: '0.75rem', background: 'white', borderRadius: '8px', border: '1px solid #e5e7eb' }}>{currentUser?.Profile?.phone || 'N/A'}</p>
                      </div>
                    </div>
                  </div>

                  <div style={{ marginTop: '2rem', paddingTop: '2rem', borderTop: '2px solid #e5e7eb' }}>
                    <button
                      onClick={() => setIsEditing(true)}
                      className="sd-button-primary"
                    >
                      ✏️ Edit Profile
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </main>

      </div>
    </DashboardLayout>
  );
}
