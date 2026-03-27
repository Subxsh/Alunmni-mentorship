import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { alumniAPI } from '../api/apiService';
import { Navbar, Footer } from '../components/shared';
import '../styles/global.css';

export default function AlumniProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [alumni, setAlumni] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    company: '',
    designation: '',
    bio: '',
    skills: '',
    phone: '',
    location: '',
    linkedin_url: '',
    specialization: '',
    industry: '',
    graduation_year: '',
    experience_years: ''
  });

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  useEffect(() => {
    fetchProfile();
  }, [id]);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const res = await alumniAPI.getAlumniProfile(id);
      console.log('Profile API response:', res.data);
      setFormData({
        name: res.data.name || '',
        email: res.data.email || '',
        company: res.data.company || '',
        designation: res.data.designation || '',
        years_of_experience: res.data.years_of_experience || '',
        place: res.data.place || '',
        specialization: res.data.specialization || '',
        passout_year: res.data.passout_year || ''
      });
    } catch (err) {
      console.error('Error fetching profile:', err);
      alert('Error loading profile');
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
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log('=== ALUMNI PROFILE SUBMIT STARTED ===');
    console.log('Current formData:', JSON.stringify(formData));

    try {
      const updateData = {
        ...formData,
        skills: formData.skills.split(',').map(s => s.trim()).filter(s => s)
      };

      console.log('=== SENDING TO BACKEND ===');
      console.log('Update data:', JSON.stringify(updateData));

      const res = await alumniAPI.updateAlumni(parseInt(id), updateData);

      console.log('=== BACKEND RESPONSE ===');
      console.log('Response:', JSON.stringify(res.data));

      if (res.data.success) {
        setAlumni(res.data.alumni);
        setIsEditing(false);
        alert('✅ Profile updated successfully!');
      } else {
        alert('❌ Error: ' + (res.data.message || 'Failed to update profile'));
      }
    } catch (err) {
      console.error('❌ Error updating profile:', err);
      console.error('Error response:', err.response?.data);
      alert('❌ Error updating profile: ' + (err.response?.data?.message || err.message));
    }
  };

  const handleCancel = () => {
    fetchAlumni();
    setIsEditing(false);
  };

  if (loading) {
    return (
      <>
        <Navbar user={user} onLogout={handleLogout} links={[
          { label: 'Home', href: '/' },
          { label: 'Dashboard', href: '/alumni-dashboard' },
          { label: 'Alumni', href: '/alumni' }
        ]} />
        <div style={{ textAlign: 'center', padding: '3rem' }}>
          <div className="spinner" style={{ margin: '0 auto' }}></div>
          <p style={{ marginTop: '1rem', color: '#666' }}>Loading alumni profile...</p>
        </div>
        <Footer />
      </>
    );
  }

  if (!alumni) {
    return (
      <>
        <Navbar user={user} onLogout={handleLogout} links={[
          { label: 'Home', href: '/' },
          { label: 'Dashboard', href: '/alumni-dashboard' },
          { label: 'Alumni', href: '/alumni' }
        ]} />
        <div style={{ textAlign: 'center', padding: '3rem' }}>
          <h2>Alumni not found</h2>
          <button onClick={() => navigate('/alumni')} style={{
            padding: '0.75rem 1.5rem',
            background: '#667eea',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
            fontWeight: '600'
          }}>Back to Alumni List</button>
        </div>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar user={user} onLogout={handleLogout} links={[
        { label: 'Home', href: '/' },
        { label: 'Dashboard', href: '/alumni-dashboard' },
        { label: 'Alumni', href: '/alumni' }
      ]} />

      <main className="container" style={{ padding: '2rem 1rem', maxWidth: '800px', margin: '0 auto' }}>
        <button 
          onClick={() => navigate('/alumni')}
          style={{
            marginBottom: '1.5rem',
            padding: '0.5rem 1rem',
            background: 'transparent',
            color: '#667eea',
            border: 'none',
            cursor: 'pointer',
            fontWeight: '600',
            fontSize: '0.95rem'
          }}
        >
          ← Back to Alumni List
        </button>

        <div className="card" style={{
          background: 'white',
          borderRadius: '16px',
          padding: '2rem',
          boxShadow: '0 4px 15px rgba(0,0,0,0.08)',
          border: '1px solid #e5e7eb'
        }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '2rem',
            paddingBottom: '1rem',
            borderBottom: '2px solid #e5e7eb'
          }}>
            <h1 style={{ margin: 0, fontSize: '1.8rem' }}>👤 {alumni.name}</h1>
            {!isEditing && user?.id === parseInt(id) && (
              <button
                onClick={() => setIsEditing(true)}
                style={{
                  padding: '0.75rem 1.5rem',
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontWeight: '600'
                }}
              >
                ✏️ Edit Profile
              </button>
            )}
          </div>

          {!isEditing ? (
            // VIEW MODE
            <>
              <div style={{ marginBottom: '2rem' }}>
                <h3 style={{ marginBottom: '1rem', color: '#333' }}>📧 Contact Information</h3>
                <div style={{ 
                  background: '#f9f9f9',
                  padding: '1rem',
                  borderRadius: '8px',
                  border: '1px solid #e5e7eb'
                }}>
                  <p style={{ margin: '0.5rem 0' }}><strong>Email:</strong> {alumni.email}</p>
                  <p style={{ margin: '0.5rem 0' }}><strong>Phone:</strong> {alumni.Profile?.phone || 'Not provided'}</p>
                  <p style={{ margin: '0.5rem 0' }}><strong>Location:</strong> {alumni.Profile?.location || 'Not provided'}</p>
                  <p style={{ margin: '0.5rem 0' }}><strong>LinkedIn:</strong> {alumni.Profile?.linkedin_url ? 
                    <a href={alumni.Profile.linkedin_url} target="_blank" rel="noopener noreferrer" style={{ color: '#667eea' }}>View Profile</a>
                    : 'Not provided'
                  }</p>
                </div>
              </div>

              <div style={{ marginBottom: '2rem' }}>
                <h3 style={{ marginBottom: '1rem', color: '#333' }}>💼 Professional Information</h3>
                <div style={{ 
                  background: '#f9f9f9',
                  padding: '1rem',
                  borderRadius: '8px',
                  border: '1px solid #e5e7eb'
                }}>
                  <p style={{ margin: '0.5rem 0' }}><strong>Company:</strong> {alumni.Profile?.company || 'Not provided'}</p>
                  <p style={{ margin: '0.5rem 0' }}><strong>Designation:</strong> {alumni.Profile?.designation || 'Not provided'}</p>
                  <p style={{ margin: '0.5rem 0' }}><strong>Bio:</strong> {alumni.Profile?.bio || 'Not provided'}</p>
                  <p style={{ margin: '0.5rem 0' }}><strong>Skills:</strong> {Array.isArray(alumni.Profile?.skills) 
                    ? alumni.Profile.skills.join(', ')
                    : alumni.Profile?.skills || 'Not provided'
                  }</p>
                </div>
              </div>

              <div style={{ marginBottom: '2rem' }}>
                <h3 style={{ marginBottom: '1rem', color: '#333' }}>🎓 Alumni Information</h3>
                <div style={{ 
                  background: '#f9f9f9',
                  padding: '1rem',
                  borderRadius: '8px',
                  border: '1px solid #e5e7eb'
                }}>
                  <p style={{ margin: '0.5rem 0' }}><strong>Specialization:</strong> {alumni.AlumniProfile?.specialization || 'Not provided'}</p>
                  <p style={{ margin: '0.5rem 0' }}><strong>Industry:</strong> {alumni.AlumniProfile?.industry || 'Not provided'}</p>
                  <p style={{ margin: '0.5rem 0' }}><strong>Graduation Year:</strong> {alumni.AlumniProfile?.graduation_year || 'Not provided'}</p>
                  <p style={{ margin: '0.5rem 0' }}><strong>Experience:</strong> {alumni.AlumniProfile?.experience_years || 0} years</p>
                </div>
              </div>
            </>
          ) : (
            // EDIT MODE
            <>
              <form onSubmit={handleSubmit}>
                <div style={{ marginBottom: '2rem' }}>
                  <h3 style={{ marginBottom: '1rem', color: '#333' }}>📧 Contact Information</h3>
                  
                  <div className="form-group" style={{ marginBottom: '1rem' }}>
                    <label style={{ fontWeight: 600, marginBottom: '0.5rem', display: 'block' }}>Name</label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      disabled
                      style={{
                        width: '100%',
                        padding: '0.75rem',
                        border: '2px solid #e5e7eb',
                        borderRadius: '8px',
                        backgroundColor: '#f5f5f5',
                        cursor: 'not-allowed'
                      }}
                    />
                    <small style={{ color: '#999' }}>Cannot be changed</small>
                  </div>

                  <div className="form-group" style={{ marginBottom: '1rem' }}>
                    <label style={{ fontWeight: 600, marginBottom: '0.5rem', display: 'block' }}>Email</label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      disabled
                      style={{
                        width: '100%',
                        padding: '0.75rem',
                        border: '2px solid #e5e7eb',
                        borderRadius: '8px',
                        backgroundColor: '#f5f5f5',
                        cursor: 'not-allowed'
                      }}
                    />
                    <small style={{ color: '#999' }}>Cannot be changed</small>
                  </div>

                  <div className="form-group" style={{ marginBottom: '1rem' }}>
                    <label style={{ fontWeight: 600, marginBottom: '0.5rem', display: 'block' }}>Phone</label>
                    <input
                      type="text"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="e.g., +1-555-0101"
                      style={{
                        width: '100%',
                        padding: '0.75rem',
                        border: '2px solid #e5e7eb',
                        borderRadius: '8px',
                        fontSize: '0.95rem'
                      }}
                    />
                  </div>

                  <div className="form-group" style={{ marginBottom: '1rem' }}>
                    <label style={{ fontWeight: 600, marginBottom: '0.5rem', display: 'block' }}>Location</label>
                    <input
                      type="text"
                      name="location"
                      value={formData.location}
                      onChange={handleChange}
                      placeholder="e.g., New York, NY"
                      style={{
                        width: '100%',
                        padding: '0.75rem',
                        border: '2px solid #e5e7eb',
                        borderRadius: '8px',
                        fontSize: '0.95rem'
                      }}
                    />
                  </div>

                  <div className="form-group" style={{ marginBottom: '1rem' }}>
                    <label style={{ fontWeight: 600, marginBottom: '0.5rem', display: 'block' }}>LinkedIn URL</label>
                    <input
                      type="url"
                      name="linkedin_url"
                      value={formData.linkedin_url}
                      onChange={handleChange}
                      placeholder="https://linkedin.com/in/yourprofile"
                      style={{
                        width: '100%',
                        padding: '0.75rem',
                        border: '2px solid #e5e7eb',
                        borderRadius: '8px',
                        fontSize: '0.95rem'
                      }}
                    />
                  </div>
                </div>

                <div style={{ marginBottom: '2rem' }}>
                  <h3 style={{ marginBottom: '1rem', color: '#333' }}>💼 Professional Information</h3>
                  
                  <div className="form-group" style={{ marginBottom: '1rem' }}>
                    <label style={{ fontWeight: 600, marginBottom: '0.5rem', display: 'block' }}>Company</label>
                    <input
                      type="text"
                      name="company"
                      value={formData.company}
                      onChange={handleChange}
                      placeholder="e.g., Tech Innovations Inc."
                      style={{
                        width: '100%',
                        padding: '0.75rem',
                        border: '2px solid #e5e7eb',
                        borderRadius: '8px',
                        fontSize: '0.95rem'
                      }}
                    />
                  </div>

                  <div className="form-group" style={{ marginBottom: '1rem' }}>
                    <label style={{ fontWeight: 600, marginBottom: '0.5rem', display: 'block' }}>Designation</label>
                    <input
                      type="text"
                      name="designation"
                      value={formData.designation}
                      onChange={handleChange}
                      placeholder="e.g., Senior Software Engineer"
                      style={{
                        width: '100%',
                        padding: '0.75rem',
                        border: '2px solid #e5e7eb',
                        borderRadius: '8px',
                        fontSize: '0.95rem'
                      }}
                    />
                  </div>

                  <div className="form-group" style={{ marginBottom: '1rem' }}>
                    <label style={{ fontWeight: 600, marginBottom: '0.5rem', display: 'block' }}>Bio</label>
                    <textarea
                      name="bio"
                      value={formData.bio}
                      onChange={handleChange}
                      placeholder="Tell about yourself..."
                      rows="4"
                      style={{
                        width: '100%',
                        padding: '0.75rem',
                        border: '2px solid #e5e7eb',
                        borderRadius: '8px',
                        fontSize: '0.95rem',
                        fontFamily: 'inherit',
                        resize: 'vertical'
                      }}
                    />
                  </div>

                  <div className="form-group" style={{ marginBottom: '1rem' }}>
                    <label style={{ fontWeight: 600, marginBottom: '0.5rem', display: 'block' }}>Skills (comma-separated)</label>
                    <input
                      type="text"
                      name="skills"
                      value={formData.skills}
                      onChange={handleChange}
                      placeholder="e.g., React, Node.js, TypeScript, MongoDB"
                      style={{
                        width: '100%',
                        padding: '0.75rem',
                        border: '2px solid #e5e7eb',
                        borderRadius: '8px',
                        fontSize: '0.95rem'
                      }}
                    />
                  </div>
                </div>

                <div style={{ marginBottom: '2rem' }}>
                  <h3 style={{ marginBottom: '1rem', color: '#333' }}>🎓 Alumni Information</h3>
                  
                  <div className="form-group" style={{ marginBottom: '1rem' }}>
                    <label style={{ fontWeight: 600, marginBottom: '0.5rem', display: 'block' }}>Specialization</label>
                    <input
                      type="text"
                      name="specialization"
                      value={formData.specialization}
                      onChange={handleChange}
                      placeholder="e.g., Full Stack Web Development"
                      style={{
                        width: '100%',
                        padding: '0.75rem',
                        border: '2px solid #e5e7eb',
                        borderRadius: '8px',
                        fontSize: '0.95rem'
                      }}
                    />
                  </div>

                  <div className="form-group" style={{ marginBottom: '1rem' }}>
                    <label style={{ fontWeight: 600, marginBottom: '0.5rem', display: 'block' }}>Industry</label>
                    <input
                      type="text"
                      name="industry"
                      value={formData.industry}
                      onChange={handleChange}
                      placeholder="e.g., Technology, Finance, Healthcare"
                      style={{
                        width: '100%',
                        padding: '0.75rem',
                        border: '2px solid #e5e7eb',
                        borderRadius: '8px',
                        fontSize: '0.95rem'
                      }}
                    />
                  </div>

                  <div className="form-group" style={{ marginBottom: '1rem' }}>
                    <label style={{ fontWeight: 600, marginBottom: '0.5rem', display: 'block' }}>Graduation Year</label>
                    <input
                      type="number"
                      name="graduation_year"
                      value={formData.graduation_year}
                      onChange={handleChange}
                      placeholder="e.g., 2020"
                      style={{
                        width: '100%',
                        padding: '0.75rem',
                        border: '2px solid #e5e7eb',
                        borderRadius: '8px',
                        fontSize: '0.95rem'
                      }}
                    />
                  </div>

                  <div className="form-group" style={{ marginBottom: '2rem' }}>
                    <label style={{ fontWeight: 600, marginBottom: '0.5rem', display: 'block' }}>Years of Experience</label>
                    <input
                      type="number"
                      name="experience_years"
                      value={formData.experience_years}
                      onChange={handleChange}
                      placeholder="e.g., 5"
                      style={{
                        width: '100%',
                        padding: '0.75rem',
                        border: '2px solid #e5e7eb',
                        borderRadius: '8px',
                        fontSize: '0.95rem'
                      }}
                    />
                  </div>
                </div>

                <div style={{
                  display: 'flex',
                  gap: '1rem',
                  justifyContent: 'flex-end',
                  paddingTop: '1rem',
                  borderTop: '2px solid #e5e7eb'
                }}>
                  <button
                    type="button"
                    onClick={handleCancel}
                    style={{
                      padding: '0.75rem 1.5rem',
                      background: '#e5e7eb',
                      color: '#333',
                      border: 'none',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      fontWeight: '600'
                    }}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    style={{
                      padding: '0.75rem 1.5rem',
                      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                      color: 'white',
                      border: 'none',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      fontWeight: '600'
                    }}
                  >
                    💾 Save Changes
                  </button>
                </div>
              </form>
            </>
          )}
        </div>
      </main>

      <Footer />
    </>
  );
}
