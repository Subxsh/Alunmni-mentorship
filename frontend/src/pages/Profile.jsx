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
    specialization: ''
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
      setProfile(res.data.user);
      setFormData({
        bio: res.data.user.Profile?.bio || '',
        skills: res.data.user.Profile?.skills?.join(', ') || '',
        company: res.data.user.Profile?.company || '',
        designation: res.data.user.Profile?.designation || '',
        phone: res.data.user.Profile?.phone || '',
        location: res.data.user.Profile?.location || '',
        ...(user?.role === 'alumni' && {
          graduation_year: res.data.user.AlumniProfile?.graduation_year || '',
          industry: res.data.user.AlumniProfile?.industry || '',
          experience_years: res.data.user.AlumniProfile?.experience_years || 0,
          specialization: res.data.user.AlumniProfile?.specialization || ''
        })
      });
    } catch (err) {
      console.error('Error fetching profile:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updateData = {
        ...formData,
        skills: formData.skills ? formData.skills.split(',').map(s => s.trim()).filter(s => s) : []
      };
      console.log('Sending update data:', updateData);
      const res = await profileAPI.updateProfile(updateData);
      console.log('Update response:', res);
      alert('✅ Profile updated successfully!');
      setIsEditing(false);
      fetchProfile();
    } catch (err) {
      console.error('Full error object:', err);
      const errorMessage = err.response?.data?.message || err.message || 'Unknown error occurred';
      alert('❌ Error updating profile: ' + errorMessage);
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: '#f8f9fa' }}>
        <Navbar user={user} onLogout={handleLogout} />
        <div style={{ flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>⏳</div>
            <p style={{ color: '#666' }}>Loading your profile...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: '#f8f9fa' }}>
      <Navbar user={user} onLogout={handleLogout} />

      {/* Hero Section */}
      <div style={{
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        color: 'white',
        padding: '2rem 1rem',
        marginBottom: '2rem'
      }}>
        <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
          <h1 style={{ margin: '0 0 0.5rem 0', fontSize: '2.5rem', fontWeight: '800' }}>
            👤 My Profile
          </h1>
          <p style={{ margin: 0, fontSize: '1.1rem', opacity: 0.9 }}>
            {isEditing ? '✏️ Edit your profile information' : 'View and manage your profile'}
          </p>
        </div>
      </div>

      <main style={{ maxWidth: '1000px', margin: '0 auto', width: '100%', padding: '0 1rem 2rem', flex: 1 }}>
        {!isEditing ? (
          // View Mode
          <div style={{
            background: 'white',
            borderRadius: '16px',
            padding: '2rem',
            boxShadow: '0 4px 15px rgba(0,0,0,0.08)',
            border: '1px solid #e5e7eb'
          }}>
            {/* Header with Edit Button */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', paddingBottom: '2rem', borderBottom: '2px solid #e5e7eb' }}>
              <div>
                <h2 style={{ margin: 0, fontSize: '1.8rem', color: '#1a1a1a', fontWeight: '700' }}>
                  {user?.name}
                </h2>
                <p style={{ margin: '0.5rem 0 0 0', color: '#666', fontSize: '0.95rem' }}>
                  {user?.email}
                </p>
              </div>
              <button 
                onClick={() => setIsEditing(true)}
                style={{
                  padding: '0.75rem 1.5rem',
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  fontSize: '0.95rem',
                  transition: 'all 0.3s'
                }}
                onMouseEnter={(e) => {
                  e.target.style.transform = 'translateY(-2px)';
                  e.target.style.boxShadow = '0 8px 20px rgba(102, 126, 234, 0.3)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.transform = 'translateY(0)';
                  e.target.style.boxShadow = 'none';
                }}
              >
                ✏️ Edit Profile
              </button>
            </div>

            {/* Profile Info Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem', marginBottom: '2rem' }}>
              {/* Basic Info Card */}
              <div style={{ background: '#f8f9fa', borderRadius: '12px', padding: '1.5rem', border: '1px solid #e5e7eb' }}>
                <h3 style={{ margin: '0 0 1rem 0', fontSize: '1.1rem', color: '#1a1a1a', fontWeight: '700' }}>📋 Basic Information</h3>
                <div style={{ display: 'grid', gap: '1rem' }}>
                  <div>
                    <p style={{ margin: 0, fontSize: '0.85rem', color: '#999', fontWeight: '600' }}>ROLE</p>
                    <p style={{ margin: '0.25rem 0 0 0', fontSize: '1rem', color: '#1a1a1a', fontWeight: '500' }}>
                      {user?.role === 'student' ? '🎓 Student' : user?.role === 'alumni' ? '👨‍🎓 Alumni' : '👨‍💼 Admin'}
                    </p>
                  </div>
                  <div>
                    <p style={{ margin: 0, fontSize: '0.85rem', color: '#999', fontWeight: '600' }}>LOCATION</p>
                    <p style={{ margin: '0.25rem 0 0 0', fontSize: '1rem', color: '#1a1a1a', fontWeight: '500' }}>
                      {formData.location || '—'}
                    </p>
                  </div>
                  <div>
                    <p style={{ margin: 0, fontSize: '0.85rem', color: '#999', fontWeight: '600' }}>PHONE</p>
                    <p style={{ margin: '0.25rem 0 0 0', fontSize: '1rem', color: '#1a1a1a', fontWeight: '500' }}>
                      {formData.phone || '—'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Professional Info Card */}
              <div style={{ background: '#f8f9fa', borderRadius: '12px', padding: '1.5rem', border: '1px solid #e5e7eb' }}>
                <h3 style={{ margin: '0 0 1rem 0', fontSize: '1.1rem', color: '#1a1a1a', fontWeight: '700' }}>💼 Professional Information</h3>
                <div style={{ display: 'grid', gap: '1rem' }}>
                  <div>
                    <p style={{ margin: 0, fontSize: '0.85rem', color: '#999', fontWeight: '600' }}>COMPANY</p>
                    <p style={{ margin: '0.25rem 0 0 0', fontSize: '1rem', color: '#1a1a1a', fontWeight: '500' }}>
                      {formData.company || '—'}
                    </p>
                  </div>
                  <div>
                    <p style={{ margin: 0, fontSize: '0.85rem', color: '#999', fontWeight: '600' }}>DESIGNATION</p>
                    <p style={{ margin: '0.25rem 0 0 0', fontSize: '1rem', color: '#1a1a1a', fontWeight: '500' }}>
                      {formData.designation || '—'}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Bio Section */}
            <div style={{ background: '#f8f9fa', borderRadius: '12px', padding: '1.5rem', border: '1px solid #e5e7eb', marginBottom: '2rem' }}>
              <h3 style={{ margin: '0 0 1rem 0', fontSize: '1.1rem', color: '#1a1a1a', fontWeight: '700' }}>📝 Bio</h3>
              <p style={{ margin: 0, color: '#666', lineHeight: 1.6, fontSize: '0.95rem' }}>
                {formData.bio || 'No bio added yet.'}
              </p>
            </div>

            {/* Skills Section */}
            {formData.skills && (
              <div style={{ background: '#f8f9fa', borderRadius: '12px', padding: '1.5rem', border: '1px solid #e5e7eb', marginBottom: '2rem' }}>
                <h3 style={{ margin: '0 0 1rem 0', fontSize: '1.1rem', color: '#1a1a1a', fontWeight: '700' }}>🎯 Skills</h3>
                <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                  {formData.skills.split(',').map((skill, idx) => (
                    <span key={idx} style={{
                      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                      color: 'white',
                      padding: '0.5rem 1rem',
                      borderRadius: '8px',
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
              <div style={{ background: '#f8f9fa', borderRadius: '12px', padding: '1.5rem', border: '1px solid #e5e7eb' }}>
                <h3 style={{ margin: '0 0 1.5rem 0', fontSize: '1.1rem', color: '#1a1a1a', fontWeight: '700' }}>🎓 Alumni Information</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                  <div>
                    <p style={{ margin: 0, fontSize: '0.85rem', color: '#999', fontWeight: '600' }}>GRADUATION YEAR</p>
                    <p style={{ margin: '0.25rem 0 0 0', fontSize: '1rem', color: '#1a1a1a', fontWeight: '500' }}>
                      {formData.graduation_year || '—'}
                    </p>
                  </div>
                  <div>
                    <p style={{ margin: 0, fontSize: '0.85rem', color: '#999', fontWeight: '600' }}>INDUSTRY</p>
                    <p style={{ margin: '0.25rem 0 0 0', fontSize: '1rem', color: '#1a1a1a', fontWeight: '500' }}>
                      {formData.industry || '—'}
                    </p>
                  </div>
                  <div>
                    <p style={{ margin: 0, fontSize: '0.85rem', color: '#999', fontWeight: '600' }}>EXPERIENCE</p>
                    <p style={{ margin: '0.25rem 0 0 0', fontSize: '1rem', color: '#1a1a1a', fontWeight: '500' }}>
                      {formData.experience_years ? `${formData.experience_years} years` : '—'}
                    </p>
                  </div>
                  <div>
                    <p style={{ margin: 0, fontSize: '0.85rem', color: '#999', fontWeight: '600' }}>SPECIALIZATION</p>
                    <p style={{ margin: '0.25rem 0 0 0', fontSize: '1rem', color: '#1a1a1a', fontWeight: '500' }}>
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
            boxShadow: '0 4px 15px rgba(0,0,0,0.08)',
            border: '1px solid #e5e7eb'
          }}>
            <div style={{ marginBottom: '2rem', paddingBottom: '2rem', borderBottom: '2px solid #e5e7eb' }}>
              <h2 style={{ margin: 0, fontSize: '1.5rem', color: '#1a1a1a', fontWeight: '700' }}>Edit Your Profile</h2>
            </div>

            {/* Basic Fields */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', color: '#1a1a1a', fontSize: '0.95rem' }}>
                  📝 Name
                </label>
                <input
                  type="text"
                  value={user?.name}
                  disabled
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                    fontSize: '0.95rem',
                    background: '#f0f0f0',
                    color: '#999'
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', color: '#1a1a1a', fontSize: '0.95rem' }}>
                  📧 Email
                </label>
                <input
                  type="email"
                  value={user?.email}
                  disabled
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                    fontSize: '0.95rem',
                    background: '#f0f0f0',
                    color: '#999'
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', color: '#1a1a1a', fontSize: '0.95rem' }}>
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
                    padding: '0.75rem',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                    fontSize: '0.95rem'
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', color: '#1a1a1a', fontSize: '0.95rem' }}>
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
                    padding: '0.75rem',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                    fontSize: '0.95rem'
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', color: '#1a1a1a', fontSize: '0.95rem' }}>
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
                    padding: '0.75rem',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                    fontSize: '0.95rem'
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', color: '#1a1a1a', fontSize: '0.95rem' }}>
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
                    padding: '0.75rem',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                    fontSize: '0.95rem'
                  }}
                />
              </div>
            </div>

            {/* Bio */}
            <div style={{ marginBottom: '2rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', color: '#1a1a1a', fontSize: '0.95rem' }}>
                📝 Bio
              </label>
              <textarea
                name="bio"
                value={formData.bio}
                onChange={handleChange}
                placeholder="Tell us about yourself..."
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  fontSize: '0.95rem',
                  minHeight: '100px',
                  fontFamily: 'inherit',
                  resize: 'vertical'
                }}
              />
            </div>

            {/* Skills */}
            <div style={{ marginBottom: '2rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', color: '#1a1a1a', fontSize: '0.95rem' }}>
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
                  padding: '0.75rem',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  fontSize: '0.95rem'
                }}
              />
            </div>

            {/* Alumni Section */}
            {user?.role === 'alumni' && (
              <>
                <div style={{ paddingBottom: '2rem', borderBottom: '2px solid #e5e7eb', marginBottom: '2rem' }}>
                  <h3 style={{ margin: 0, fontSize: '1.1rem', color: '#1a1a1a', fontWeight: '700' }}>🎓 Alumni Information</h3>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
                  <div>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', color: '#1a1a1a', fontSize: '0.95rem' }}>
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
                        padding: '0.75rem',
                        border: '1px solid #e5e7eb',
                        borderRadius: '8px',
                        fontSize: '0.95rem'
                      }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', color: '#1a1a1a', fontSize: '0.95rem' }}>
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
                        padding: '0.75rem',
                        border: '1px solid #e5e7eb',
                        borderRadius: '8px',
                        fontSize: '0.95rem'
                      }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', color: '#1a1a1a', fontSize: '0.95rem' }}>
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
                        padding: '0.75rem',
                        border: '1px solid #e5e7eb',
                        borderRadius: '8px',
                        fontSize: '0.95rem'
                      }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', color: '#1a1a1a', fontSize: '0.95rem' }}>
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
                        padding: '0.75rem',
                        border: '1px solid #e5e7eb',
                        borderRadius: '8px',
                        fontSize: '0.95rem'
                      }}
                    />
                  </div>
                </div>
              </>
            )}

            {/* Action Buttons */}
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                style={{
                  padding: '0.75rem 1.5rem',
                  background: '#e5e7eb',
                  color: '#1a1a1a',
                  border: 'none',
                  borderRadius: '8px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  fontSize: '0.95rem',
                  transition: 'all 0.3s'
                }}
                onMouseEnter={(e) => {
                  e.target.style.background = '#d1d5db';
                }}
                onMouseLeave={(e) => {
                  e.target.style.background = '#e5e7eb';
                }}
              >
                ❌ Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                style={{
                  padding: '0.75rem 1.5rem',
                  background: saving ? '#999' : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  fontWeight: '600',
                  cursor: saving ? 'not-allowed' : 'pointer',
                  fontSize: '0.95rem',
                  transition: 'all 0.3s'
                }}
                onMouseEnter={(e) => {
                  if (!saving) {
                    e.target.style.transform = 'translateY(-2px)';
                    e.target.style.boxShadow = '0 8px 20px rgba(102, 126, 234, 0.3)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!saving) {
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
