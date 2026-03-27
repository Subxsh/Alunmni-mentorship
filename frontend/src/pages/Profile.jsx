import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { profileAPI } from '../api/apiService';
import { Navbar, Footer } from '../components/shared';

export default function Profile() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    bio: '',
    skills: '',
    company: '',
    designation: '',
    phone: '',
    location: '',
    graduation_year: '',
    industry: '',
    experience_years: 0,
    specialization: '',
    department: '',
    year_of_passing: '',
    area_of_interest: '',
    linkedin_url: '',
    resume_url: ''
  });

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    fetchProfile();
  }, [user, navigate]);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const res = await profileAPI.getProfile();
      console.log('Profile fetched:', res.data.user);
      setProfile(res.data.user);
      setFormData({
        bio: res.data.user.Profile?.bio || '',
        skills: res.data.user.Profile?.skills?.join(', ') || '',
        company: res.data.user.Profile?.company || '',
        designation: res.data.user.Profile?.designation || '',
        phone: res.data.user.Profile?.phone || '',
        location: res.data.user.Profile?.location || '',
        department: res.data.user.Profile?.department || '',
        year_of_passing: res.data.user.Profile?.year_of_passing || '',
        area_of_interest: res.data.user.Profile?.area_of_interest || '',
        linkedin_url: res.data.user.Profile?.linkedin_url || '',
        resume_url: res.data.user.Profile?.resume_url || '',
        ...(user?.role === 'alumni' && {
          graduation_year: res.data.user.AlumniProfile?.graduation_year || '',
          industry: res.data.user.AlumniProfile?.industry || '',
          experience_years: res.data.user.AlumniProfile?.experience_years || 0,
          specialization: res.data.user.AlumniProfile?.specialization || ''
        })
      });
    } catch (err) {
      console.error('Error fetching profile:', err);
      alert('Error fetching profile: ' + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    console.log(`Field ${name} changed to:`, value);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log('=== FORM SUBMIT STARTED ===');
    console.log('Current formData:', JSON.stringify(formData));
    setSaving(true);
    
    try {
      // Prepare update data - skills should remain as string if empty
      const skillsArray = formData.skills && formData.skills.trim() 
        ? formData.skills.split(',').map(s => s.trim()).filter(s => s) 
        : [];
      
      const updateData = {
        bio: formData.bio,
        skills: skillsArray,
        phone: formData.phone,
        location: formData.location,
        company: formData.company,
        designation: formData.designation,
        department: formData.department,
        year_of_passing: formData.year_of_passing,
        area_of_interest: formData.area_of_interest,
        linkedin_url: formData.linkedin_url,
        resume_url: formData.resume_url
      };
      
      // Add alumni fields if user is alumni
      if (user?.role === 'alumni') {
        updateData.graduation_year = formData.graduation_year;
        updateData.industry = formData.industry;
        updateData.experience_years = formData.experience_years;
        updateData.specialization = formData.specialization;
      }
      
      console.log('=== SENDING TO BACKEND ===');
      console.log('Update data:', JSON.stringify(updateData));
      
      const res = await profileAPI.updateProfile(updateData);
      
      console.log('=== BACKEND RESPONSE ===');
      console.log('Response:', JSON.stringify(res.data));
      
      if (res.data?.success) {
        alert('✅ Profile updated successfully!');
        setIsEditing(false);
        
        // Refetch fresh profile data from backend
        console.log('Refetching profile after successful save...');
        await fetchProfile();
      } else {
        alert('❌ Profile update failed: ' + (res.data?.message || 'Unknown error'));
      }
    } catch (err) {
      console.error('=== ERROR CAUGHT ===');
      console.error('Error details:', err);
      console.error('Response data:', err.response?.data);
      const errorMessage = err.response?.data?.message || err.message || 'Unknown error occurred';
      alert('❌ Error updating profile: ' + errorMessage);
    } finally {
      setSaving(false);
      console.log('=== FORM SUBMIT COMPLETED ===');
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: '#f6f7fb' }}>
        <Navbar user={user} onLogout={handleLogout} />
        <div style={{ flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>⏳</div>
            <p style={{ color: '#a7b2c6', fontSize: '1.05rem', fontWeight: '500' }}>Loading your profile...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: '#f6f7fb' }}>
      <Navbar user={user} onLogout={handleLogout} />

      {/* Hero Section - Light Welcome Card */}
      <div style={{
        padding: '1.5rem 1rem',
        marginBottom: '2rem',
        background: '#f6f7fb'
      }}>
        <div style={{ 
          maxWidth: '1000px', 
          margin: '0 auto',
          background: 'white',
          borderRadius: '16px',
          padding: '2rem',
          boxShadow: '0 8px 24px rgba(0,0,0,0.06)',
          border: '1px solid #e6e8ec',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '2rem'
        }}>
          <div>
            <h1 style={{ margin: '0 0 0.5rem 0', fontSize: '2rem', fontWeight: '700', color: '#1a1a1a' }}>
              👤 My Profile
            </h1>
            <p style={{ margin: 0, fontSize: '1.05rem', color: '#667eea', fontWeight: '600' }}>
              Welcome back, <span style={{ color: '#1a1a1a' }}>{user?.name || 'Student'}!</span>
            </p>
          </div>
          <button
            onClick={handleLogout}
            style={{
              padding: '0.75rem 1.5rem',
              background: '#f0f0f0',
              color: '#1a1a1a',
              border: '1px solid #e6e8ec',
              borderRadius: '10px',
              fontWeight: '600',
              cursor: 'pointer',
              fontSize: '0.95rem',
              transition: 'all 0.3s',
              whiteSpace: 'nowrap'
            }}
            onMouseEnter={(e) => {
              e.target.style.background = '#e6e8ec';
              e.target.style.transform = 'translateY(-2px)';
              e.target.style.boxShadow = '0 4px 12px rgba(0,0,0,0.08)';
            }}
            onMouseLeave={(e) => {
              e.target.style.background = '#f0f0f0';
              e.target.style.transform = 'translateY(0)';
              e.target.style.boxShadow = 'none';
            }}
          >
            🚪 Logout
          </button>
        </div>
      </div>

      <main style={{ maxWidth: '1000px', margin: '0 auto', width: '100%', padding: '0 1rem 2rem', flex: 1 }}>
        {!isEditing ? (
          // View Mode
          <div style={{
            background: 'white',
            borderRadius: '16px',
            padding: '2rem',
            boxShadow: '0 8px 24px rgba(0,0,0,0.06)',
            border: '1px solid #e6e8ec'
          }}>
            {/* Header with Edit Button */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', paddingBottom: '2rem', borderBottom: '2px solid #f0f1f3' }}>
              <div>
                <h2 style={{ margin: 0, fontSize: '1.6rem', color: '#1a1a1a', fontWeight: '700' }}>
                  {user?.name}
                </h2>
                <p style={{ margin: '0.5rem 0 0 0', color: '#a7b2c6', fontSize: '0.95rem' }}>
                  {user?.email}
                </p>
              </div>
              <button 
                onClick={() => setIsEditing(true)}
                style={{
                  padding: '0.75rem 1.5rem',
                  background: '#4f6df5',
                  color: 'white',
                  border: 'none',
                  borderRadius: '10px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  fontSize: '0.95rem',
                  transition: 'all 0.3s'
                }}
                onMouseEnter={(e) => {
                  e.target.style.transform = 'translateY(-2px)';
                  e.target.style.background = '#3d5dd5';
                  e.target.style.boxShadow = '0 8px 20px rgba(79, 109, 245, 0.25)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.transform = 'translateY(0)';
                  e.target.style.background = '#4f6df5';
                  e.target.style.boxShadow = 'none';
                }}
              >
                ✏️ Edit Profile
              </button>
            </div>

            {/* Profile Info Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
              {/* Basic Info Card */}
              <div style={{ background: 'white', borderRadius: '14px', padding: '1.5rem', border: '1px solid #e6e8ec', boxShadow: '0 4px 16px rgba(0,0,0,0.05)' }}>
                <h3 style={{ margin: '0 0 1.2rem 0', fontSize: '1rem', color: '#1a1a1a', fontWeight: '700' }}>📋 Basic Information</h3>
                <div style={{ display: 'grid', gap: '1.2rem' }}>
                  <div>
                    <p style={{ margin: 0, fontSize: '0.8rem', color: '#a7b2c6', fontWeight: '600', letterSpacing: '0.5px' }}>ROLE</p>
                    <p style={{ margin: '0.4rem 0 0 0', fontSize: '1rem', color: '#1a1a1a', fontWeight: '500' }}>
                      {user?.role === 'student' ? '🎓 Student' : user?.role === 'alumni' ? '👨‍🎓 Alumni' : '👨‍💼 Admin'}
                    </p>
                  </div>
                  <div>
                    <p style={{ margin: 0, fontSize: '0.8rem', color: '#a7b2c6', fontWeight: '600', letterSpacing: '0.5px' }}>LOCATION</p>
                    <p style={{ margin: '0.4rem 0 0 0', fontSize: '1rem', color: '#1a1a1a', fontWeight: '500' }}>
                      {formData.location || '—'}
                    </p>
                  </div>
                  <div>
                    <p style={{ margin: 0, fontSize: '0.8rem', color: '#a7b2c6', fontWeight: '600', letterSpacing: '0.5px' }}>PHONE</p>
                    <p style={{ margin: '0.4rem 0 0 0', fontSize: '1rem', color: '#1a1a1a', fontWeight: '500' }}>
                      {formData.phone || '—'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Professional Info Card - Only for Alumni */}
              {user?.role === 'alumni' && (
              <div style={{ background: 'white', borderRadius: '14px', padding: '1.5rem', border: '1px solid #e6e8ec', boxShadow: '0 4px 16px rgba(0,0,0,0.05)' }}>
                <h3 style={{ margin: '0 0 1.2rem 0', fontSize: '1rem', color: '#1a1a1a', fontWeight: '700' }}>💼 Professional Information</h3>
                <div style={{ display: 'grid', gap: '1.2rem' }}>
                  <div>
                    <p style={{ margin: 0, fontSize: '0.8rem', color: '#a7b2c6', fontWeight: '600', letterSpacing: '0.5px' }}>COMPANY</p>
                    <p style={{ margin: '0.4rem 0 0 0', fontSize: '1rem', color: '#1a1a1a', fontWeight: '500' }}>
                      {formData.company || '—'}
                    </p>
                  </div>
                  <div>
                    <p style={{ margin: 0, fontSize: '0.8rem', color: '#a7b2c6', fontWeight: '600', letterSpacing: '0.5px' }}>DESIGNATION</p>
                    <p style={{ margin: '0.4rem 0 0 0', fontSize: '1rem', color: '#1a1a1a', fontWeight: '500' }}>
                      {formData.designation || '—'}
                    </p>
                  </div>
                </div>
              </div>
              )}

              {/* Student Info Card - Only for Students */}
              {user?.role === 'student' && (
              <div style={{ background: 'white', borderRadius: '14px', padding: '1.5rem', border: '1px solid #e6e8ec', boxShadow: '0 4px 16px rgba(0,0,0,0.05)' }}>
                <h3 style={{ margin: '0 0 1.2rem 0', fontSize: '1rem', color: '#1a1a1a', fontWeight: '700' }}>🎓 Academic Information</h3>
                <div style={{ display: 'grid', gap: '1.2rem' }}>
                  <div>
                    <p style={{ margin: 0, fontSize: '0.8rem', color: '#a7b2c6', fontWeight: '600', letterSpacing: '0.5px' }}>DEPARTMENT</p>
                    <p style={{ margin: '0.4rem 0 0 0', fontSize: '1rem', color: '#1a1a1a', fontWeight: '500' }}>
                      {formData.department || '—'}
                    </p>
                  </div>
                  <div>
                    <p style={{ margin: 0, fontSize: '0.8rem', color: '#a7b2c6', fontWeight: '600', letterSpacing: '0.5px' }}>YEAR OF PASSING</p>
                    <p style={{ margin: '0.4rem 0 0 0', fontSize: '1rem', color: '#1a1a1a', fontWeight: '500' }}>
                      {formData.year_of_passing || '—'}
                    </p>
                  </div>
                  <div>
                    <p style={{ margin: 0, fontSize: '0.8rem', color: '#a7b2c6', fontWeight: '600', letterSpacing: '0.5px' }}>AREA OF INTEREST</p>
                    <p style={{ margin: '0.4rem 0 0 0', fontSize: '1rem', color: '#1a1a1a', fontWeight: '500' }}>
                      {formData.area_of_interest || '—'}
                    </p>
                  </div>
                </div>
              </div>
              )}

              {/* Professional Links Card - For Students */}
              {user?.role === 'student' && (
              <div style={{ background: 'white', borderRadius: '14px', padding: '1.5rem', border: '1px solid #e6e8ec', boxShadow: '0 4px 16px rgba(0,0,0,0.05)' }}>
                <h3 style={{ margin: '0 0 1.2rem 0', fontSize: '1rem', color: '#1a1a1a', fontWeight: '700' }}>💼 Professional Links</h3>
                <div style={{ display: 'grid', gap: '1.2rem' }}>
                  <div>
                    <p style={{ margin: 0, fontSize: '0.8rem', color: '#a7b2c6', fontWeight: '600', letterSpacing: '0.5px' }}>LINKEDIN</p>
                    <p style={{ margin: '0.4rem 0 0 0', fontSize: '1rem', color: '#1a1a1a', fontWeight: '500' }}>
                      {formData.linkedin_url ? (
                        <a href={formData.linkedin_url} target="_blank" rel="noopener noreferrer" style={{ color: '#4f6df5', textDecoration: 'none', fontWeight: '600' }}>
                          View Profile →
                        </a>
                      ) : '—'}
                    </p>
                  </div>
                  <div>
                    <p style={{ margin: 0, fontSize: '0.8rem', color: '#a7b2c6', fontWeight: '600', letterSpacing: '0.5px' }}>RESUME</p>
                    <p style={{ margin: '0.4rem 0 0 0', fontSize: '1rem', color: '#1a1a1a', fontWeight: '500' }}>
                      {formData.resume_url ? (
                        <a href={formData.resume_url} target="_blank" rel="noopener noreferrer" style={{ color: '#4f6df5', textDecoration: 'none', fontWeight: '600' }}>
                          Download →
                        </a>
                      ) : '—'}
                    </p>
                  </div>
                </div>
              </div>
              )}
            </div>

            {/* Bio Section */}
            <div style={{ background: 'white', borderRadius: '14px', padding: '1.5rem', border: '1px solid #e6e8ec', boxShadow: '0 4px 16px rgba(0,0,0,0.05)', marginBottom: '1.5rem' }}>
              <h3 style={{ margin: '0 0 1.2rem 0', fontSize: '1rem', color: '#1a1a1a', fontWeight: '700' }}>📝 Bio</h3>
              <p style={{ margin: 0, color: '#666', lineHeight: 1.6, fontSize: '0.95rem' }}>
                {formData.bio || 'No bio added yet.'}
              </p>
            </div>

            {/* Skills Section */}
            {formData.skills && (
              <div style={{ background: 'white', borderRadius: '14px', padding: '1.5rem', border: '1px solid #e6e8ec', boxShadow: '0 4px 16px rgba(0,0,0,0.05)', marginBottom: '1.5rem' }}>
                <h3 style={{ margin: '0 0 1.2rem 0', fontSize: '1rem', color: '#1a1a1a', fontWeight: '700' }}>🎯 Skills</h3>
                <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                  {formData.skills.split(',').map((skill, idx) => (
                    <span key={idx} style={{
                      background: '#4f6df5',
                      color: 'white',
                      padding: '0.5rem 1rem',
                      borderRadius: '10px',
                      fontSize: '0.9rem',
                      fontWeight: '600'
                    }}>
                      {skill.trim()}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Alumni Section */}
            {user?.role === 'alumni' && (
              <div style={{ background: 'white', borderRadius: '14px', padding: '1.5rem', border: '1px solid #e6e8ec', boxShadow: '0 4px 16px rgba(0,0,0,0.05)' }}>
                <h3 style={{ margin: '0 0 1.5rem 0', fontSize: '1rem', color: '#1a1a1a', fontWeight: '700' }}>🎓 Alumni Information</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem' }}>
                  <div>
                    <p style={{ margin: 0, fontSize: '0.8rem', color: '#a7b2c6', fontWeight: '600', letterSpacing: '0.5px' }}>GRADUATION YEAR</p>
                    <p style={{ margin: '0.4rem 0 0 0', fontSize: '1rem', color: '#1a1a1a', fontWeight: '500' }}>
                      {formData.graduation_year || '—'}
                    </p>
                  </div>
                  <div>
                    <p style={{ margin: 0, fontSize: '0.8rem', color: '#a7b2c6', fontWeight: '600', letterSpacing: '0.5px' }}>INDUSTRY</p>
                    <p style={{ margin: '0.4rem 0 0 0', fontSize: '1rem', color: '#1a1a1a', fontWeight: '500' }}>
                      {formData.industry || '—'}
                    </p>
                  </div>
                  <div>
                    <p style={{ margin: 0, fontSize: '0.8rem', color: '#a7b2c6', fontWeight: '600', letterSpacing: '0.5px' }}>EXPERIENCE</p>
                    <p style={{ margin: '0.4rem 0 0 0', fontSize: '1rem', color: '#1a1a1a', fontWeight: '500' }}>
                      {formData.experience_years ? `${formData.experience_years} years` : '—'}
                    </p>
                  </div>
                  <div>
                    <p style={{ margin: 0, fontSize: '0.8rem', color: '#a7b2c6', fontWeight: '600', letterSpacing: '0.5px' }}>SPECIALIZATION</p>
                    <p style={{ margin: '0.4rem 0 0 0', fontSize: '1rem', color: '#1a1a1a', fontWeight: '500' }}>
                      {formData.specialization || '—'}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        ) : (
          // Edit Mode
          <form onSubmit={handleSubmit} style={{
            background: 'white',
            borderRadius: '16px',
            padding: '2rem',
            boxShadow: '0 8px 24px rgba(0,0,0,0.06)',
            border: '1px solid #e6e8ec'
          }}>
            <div style={{ marginBottom: '2rem', paddingBottom: '2rem', borderBottom: '2px solid #f0f1f3' }}>
              <h2 style={{ margin: 0, fontSize: '1.5rem', color: '#1a1a1a', fontWeight: '700' }}>Edit Your Profile</h2>
            </div>

            {/* Basic Fields */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '0.6rem', fontWeight: '600', color: '#1a1a1a', fontSize: '0.95rem' }}>
                  📝 Name
                </label>
                <input
                  type="text"
                  value={user?.name}
                  disabled
                  style={{
                    width: '100%',
                    padding: '0.75rem 1rem',
                    border: '1px solid #e6e8ec',
                    borderRadius: '10px',
                    fontSize: '0.95rem',
                    background: '#f9fafc',
                    color: '#999',
                    cursor: 'not-allowed'
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '0.6rem', fontWeight: '600', color: '#1a1a1a', fontSize: '0.95rem' }}>
                  📧 Email
                </label>
                <input
                  type="email"
                  value={user?.email}
                  disabled
                  style={{
                    width: '100%',
                    padding: '0.75rem 1rem',
                    border: '1px solid #e6e8ec',
                    borderRadius: '10px',
                    fontSize: '0.95rem',
                    background: '#f9fafc',
                    color: '#999',
                    cursor: 'not-allowed'
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '0.6rem', fontWeight: '600', color: '#1a1a1a', fontSize: '0.95rem' }}>
                  📍 Location
                </label>
                <input
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  placeholder="e.g., New York, USA"
                  style={{
                    width: '100%',
                    padding: '0.75rem 1rem',
                    border: '1px solid #e6e8ec',
                    borderRadius: '10px',
                    fontSize: '0.95rem',
                    background: '#f9fafc',
                    transition: 'all 0.3s'
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = '#4f6df5';
                    e.target.style.boxShadow = '0 0 0 3px rgba(79, 109, 245, 0.1)';
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = '#e6e8ec';
                    e.target.style.boxShadow = 'none';
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '0.6rem', fontWeight: '600', color: '#1a1a1a', fontSize: '0.95rem' }}>
                  📞 Phone
                </label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="+1 (555) 123-4567"
                  style={{
                    width: '100%',
                    padding: '0.75rem 1rem',
                    border: '1px solid #e6e8ec',
                    borderRadius: '10px',
                    fontSize: '0.95rem',
                    background: '#f9fafc',
                    transition: 'all 0.3s'
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = '#4f6df5';
                    e.target.style.boxShadow = '0 0 0 3px rgba(79, 109, 245, 0.1)';
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = '#e6e8ec';
                    e.target.style.boxShadow = 'none';
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '0.6rem', fontWeight: '600', color: '#1a1a1a', fontSize: '0.95rem' }}>
                  🏫 Department
                </label>
                <input
                  type="text"
                  name="department"
                  value={formData.department}
                  onChange={handleChange}
                  placeholder="e.g., Computer Science"
                  style={{
                    width: '100%',
                    padding: '0.75rem 1rem',
                    border: '1px solid #e6e8ec',
                    borderRadius: '10px',
                    fontSize: '0.95rem',
                    background: '#f9fafc',
                    transition: 'all 0.3s'
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = '#4f6df5';
                    e.target.style.boxShadow = '0 0 0 3px rgba(79, 109, 245, 0.1)';
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = '#e6e8ec';
                    e.target.style.boxShadow = 'none';
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '0.6rem', fontWeight: '600', color: '#1a1a1a', fontSize: '0.95rem' }}>
                  📅 Year of Passing
                </label>
                <input
                  type="number"
                  name="year_of_passing"
                  value={formData.year_of_passing}
                  onChange={handleChange}
                  placeholder="2024"
                  style={{
                    width: '100%',
                    padding: '0.75rem 1rem',
                    border: '1px solid #e6e8ec',
                    borderRadius: '10px',
                    fontSize: '0.95rem',
                    background: '#f9fafc',
                    transition: 'all 0.3s'
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = '#4f6df5';
                    e.target.style.boxShadow = '0 0 0 3px rgba(79, 109, 245, 0.1)';
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = '#e6e8ec';
                    e.target.style.boxShadow = 'none';
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '0.6rem', fontWeight: '600', color: '#1a1a1a', fontSize: '0.95rem' }}>
                  🎯 Area of Interest
                </label>
                <input
                  type="text"
                  name="area_of_interest"
                  value={formData.area_of_interest}
                  onChange={handleChange}
                  placeholder="e.g., Web Development"
                  style={{
                    width: '100%',
                    padding: '0.75rem 1rem',
                    border: '1px solid #e6e8ec',
                    borderRadius: '10px',
                    fontSize: '0.95rem',
                    background: '#f9fafc',
                    transition: 'all 0.3s'
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = '#4f6df5';
                    e.target.style.boxShadow = '0 0 0 3px rgba(79, 109, 245, 0.1)';
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = '#e6e8ec';
                    e.target.style.boxShadow = 'none';
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '0.6rem', fontWeight: '600', color: '#1a1a1a', fontSize: '0.95rem' }}>
                  🔗 LinkedIn URL
                </label>
                <input
                  type="url"
                  name="linkedin_url"
                  value={formData.linkedin_url}
                  onChange={handleChange}
                  placeholder="https://linkedin.com/in/yourprofile"
                  style={{
                    width: '100%',
                    padding: '0.75rem 1rem',
                    border: '1px solid #e6e8ec',
                    borderRadius: '10px',
                    fontSize: '0.95rem',
                    background: '#f9fafc',
                    transition: 'all 0.3s'
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = '#4f6df5';
                    e.target.style.boxShadow = '0 0 0 3px rgba(79, 109, 245, 0.1)';
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = '#e6e8ec';
                    e.target.style.boxShadow = 'none';
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '0.6rem', fontWeight: '600', color: '#1a1a1a', fontSize: '0.95rem' }}>
                  📄 Resume URL
                </label>
                <input
                  type="url"
                  name="resume_url"
                  value={formData.resume_url}
                  onChange={handleChange}
                  placeholder="https://example.com/resume.pdf"
                  style={{
                    width: '100%',
                    padding: '0.75rem 1rem',
                    border: '1px solid #e6e8ec',
                    borderRadius: '10px',
                    fontSize: '0.95rem',
                    background: '#f9fafc',
                    transition: 'all 0.3s'
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = '#4f6df5';
                    e.target.style.boxShadow = '0 0 0 3px rgba(79, 109, 245, 0.1)';
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = '#e6e8ec';
                    e.target.style.boxShadow = 'none';
                  }}
                />
              </div>

              {user?.role === 'alumni' && (
              <>
              <div>
                <label style={{ display: 'block', marginBottom: '0.6rem', fontWeight: '600', color: '#1a1a1a', fontSize: '0.95rem' }}>
                  💼 Company
                </label>
                <input
                  type="text"
                  name="company"
                  value={formData.company}
                  onChange={handleChange}
                  placeholder="Your company name"
                  style={{
                    width: '100%',
                    padding: '0.75rem 1rem',
                    border: '1px solid #e6e8ec',
                    borderRadius: '10px',
                    fontSize: '0.95rem',
                    background: '#f9fafc',
                    transition: 'all 0.3s'
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = '#4f6df5';
                    e.target.style.boxShadow = '0 0 0 3px rgba(79, 109, 245, 0.1)';
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = '#e6e8ec';
                    e.target.style.boxShadow = 'none';
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '0.6rem', fontWeight: '600', color: '#1a1a1a', fontSize: '0.95rem' }}>
                  👔 Designation
                </label>
                <input
                  type="text"
                  name="designation"
                  value={formData.designation}
                  onChange={handleChange}
                  placeholder="Your job title"
                  style={{
                    width: '100%',
                    padding: '0.75rem 1rem',
                    border: '1px solid #e6e8ec',
                    borderRadius: '10px',
                    fontSize: '0.95rem',
                    background: '#f9fafc',
                    transition: 'all 0.3s'
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = '#4f6df5';
                    e.target.style.boxShadow = '0 0 0 3px rgba(79, 109, 245, 0.1)';
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = '#e6e8ec';
                    e.target.style.boxShadow = 'none';
                  }}
                />
              </div>
              </>
              )}
            </div>

            {/* Bio */}
            <div style={{ marginBottom: '2rem' }}>
              <label style={{ display: 'block', marginBottom: '0.6rem', fontWeight: '600', color: '#1a1a1a', fontSize: '0.95rem' }}>
                📝 Bio
              </label>
              <textarea
                name="bio"
                value={formData.bio}
                onChange={handleChange}
                placeholder="Tell us about yourself..."
                style={{
                  width: '100%',
                  padding: '0.75rem 1rem',
                  border: '1px solid #e6e8ec',
                  borderRadius: '10px',
                  fontSize: '0.95rem',
                  minHeight: '100px',
                  fontFamily: 'inherit',
                  resize: 'vertical',
                  background: '#f9fafc',
                  transition: 'all 0.3s'
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = '#4f6df5';
                  e.target.style.boxShadow = '0 0 0 3px rgba(79, 109, 245, 0.1)';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = '#e6e8ec';
                  e.target.style.boxShadow = 'none';
                }}
              />
            </div>

            {/* Skills */}
            <div style={{ marginBottom: '2rem' }}>
              <label style={{ display: 'block', marginBottom: '0.6rem', fontWeight: '600', color: '#1a1a1a', fontSize: '0.95rem' }}>
                🎯 Skills (comma separated)
              </label>
              <input
                type="text"
                name="skills"
                value={formData.skills}
                onChange={handleChange}
                placeholder="JavaScript, React, Node.js, Python"
                style={{
                  width: '100%',
                  padding: '0.75rem 1rem',
                  border: '1px solid #e6e8ec',
                  borderRadius: '10px',
                  fontSize: '0.95rem',
                  background: '#f9fafc',
                  transition: 'all 0.3s'
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = '#4f6df5';
                  e.target.style.boxShadow = '0 0 0 3px rgba(79, 109, 245, 0.1)';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = '#e6e8ec';
                  e.target.style.boxShadow = 'none';
                }}
              />
            </div>

            {/* Alumni Section */}
            {user?.role === 'alumni' && (
              <>
                <div style={{ paddingBottom: '2rem', borderBottom: '2px solid #f0f1f3', marginBottom: '2rem' }}>
                  <h3 style={{ margin: 0, fontSize: '1rem', color: '#1a1a1a', fontWeight: '700' }}>🎓 Alumni Information</h3>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
                  <div>
                    <label style={{ display: 'block', marginBottom: '0.6rem', fontWeight: '600', color: '#1a1a1a', fontSize: '0.95rem' }}>
                      📅 Graduation Year
                    </label>
                    <input
                      type="number"
                      name="graduation_year"
                      value={formData.graduation_year}
                      onChange={handleChange}
                      placeholder="2015"
                      style={{
                        width: '100%',
                        padding: '0.75rem 1rem',
                        border: '1px solid #e6e8ec',
                        borderRadius: '10px',
                        fontSize: '0.95rem',
                        background: '#f9fafc',
                        transition: 'all 0.3s'
                      }}
                      onFocus={(e) => {
                        e.target.style.borderColor = '#4f6df5';
                        e.target.style.boxShadow = '0 0 0 3px rgba(79, 109, 245, 0.1)';
                      }}
                      onBlur={(e) => {
                        e.target.style.borderColor = '#e6e8ec';
                        e.target.style.boxShadow = 'none';
                      }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', marginBottom: '0.6rem', fontWeight: '600', color: '#1a1a1a', fontSize: '0.95rem' }}>
                      🏢 Industry
                    </label>
                    <input
                      type="text"
                      name="industry"
                      value={formData.industry}
                      onChange={handleChange}
                      placeholder="Technology, Finance, etc."
                      style={{
                        width: '100%',
                        padding: '0.75rem 1rem',
                        border: '1px solid #e6e8ec',
                        borderRadius: '10px',
                        fontSize: '0.95rem',
                        background: '#f9fafc',
                        transition: 'all 0.3s'
                      }}
                      onFocus={(e) => {
                        e.target.style.borderColor = '#4f6df5';
                        e.target.style.boxShadow = '0 0 0 3px rgba(79, 109, 245, 0.1)';
                      }}
                      onBlur={(e) => {
                        e.target.style.borderColor = '#e6e8ec';
                        e.target.style.boxShadow = 'none';
                      }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', marginBottom: '0.6rem', fontWeight: '600', color: '#1a1a1a', fontSize: '0.95rem' }}>
                      ⏱️ Years of Experience
                    </label>
                    <input
                      type="number"
                      name="experience_years"
                      value={formData.experience_years}
                      onChange={handleChange}
                      placeholder="8"
                      style={{
                        width: '100%',
                        padding: '0.75rem 1rem',
                        border: '1px solid #e6e8ec',
                        borderRadius: '10px',
                        fontSize: '0.95rem',
                        background: '#f9fafc',
                        transition: 'all 0.3s'
                      }}
                      onFocus={(e) => {
                        e.target.style.borderColor = '#4f6df5';
                        e.target.style.boxShadow = '0 0 0 3px rgba(79, 109, 245, 0.1)';
                      }}
                      onBlur={(e) => {
                        e.target.style.borderColor = '#e6e8ec';
                        e.target.style.boxShadow = 'none';
                      }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', marginBottom: '0.6rem', fontWeight: '600', color: '#1a1a1a', fontSize: '0.95rem' }}>
                      🎯 Specialization
                    </label>
                    <input
                      type="text"
                      name="specialization"
                      value={formData.specialization}
                      onChange={handleChange}
                      placeholder="Your expertise area"
                      style={{
                        width: '100%',
                        padding: '0.75rem 1rem',
                        border: '1px solid #e6e8ec',
                        borderRadius: '10px',
                        fontSize: '0.95rem',
                        background: '#f9fafc',
                        transition: 'all 0.3s'
                      }}
                      onFocus={(e) => {
                        e.target.style.borderColor = '#4f6df5';
                        e.target.style.boxShadow = '0 0 0 3px rgba(79, 109, 245, 0.1)';
                      }}
                      onBlur={(e) => {
                        e.target.style.borderColor = '#e6e8ec';
                        e.target.style.boxShadow = 'none';
                      }}
                    />
                  </div>
                </div>
              </>
            )}

            {/* Action Buttons */}
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', paddingTop: '1.5rem', borderTop: '2px solid #f0f1f3' }}>
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                style={{
                  padding: '0.75rem 1.5rem',
                  background: '#e6e8ec',
                  color: '#1a1a1a',
                  border: 'none',
                  borderRadius: '10px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  fontSize: '0.95rem',
                  transition: 'all 0.3s'
                }}
                onMouseEnter={(e) => {
                  e.target.style.background = '#d1d5db';
                  e.target.style.transform = 'translateY(-2px)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.background = '#e6e8ec';
                  e.target.style.transform = 'translateY(0)';
                }}
              >
                ❌ Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                style={{
                  padding: '0.75rem 1.5rem',
                  background: saving ? '#a7b2c6' : '#4f6df5',
                  color: 'white',
                  border: 'none',
                  borderRadius: '10px',
                  fontWeight: '600',
                  cursor: saving ? 'not-allowed' : 'pointer',
                  fontSize: '0.95rem',
                  transition: 'all 0.3s'
                }}
                onMouseEnter={(e) => {
                  if (!saving) {
                    e.target.style.background = '#3d5dd5';
                    e.target.style.transform = 'translateY(-2px)';
                    e.target.style.boxShadow = '0 8px 20px rgba(79, 109, 245, 0.25)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!saving) {
                    e.target.style.background = '#4f6df5';
                    e.target.style.transform = 'translateY(0)';
                    e.target.style.boxShadow = 'none';
                  }
                }}
              >
                {saving ? '⏳ Saving...' : '💾 Save Changes'}
              </button>
            </div>
          </form>
        )}
      </main>

      <Footer />
    </div>
  );
}
