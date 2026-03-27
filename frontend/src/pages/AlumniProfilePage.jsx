import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../components/layout/DashboardLayout';
import ProfileCard from '../components/layout/ProfileCard';
import { alumniAPI, profileAPI } from '../api/apiService';
import { useAuth } from '../context/AuthContext';

export default function AlumniProfile() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [profile, setProfile] = useState({
    company: '',
    designation: '',
    years_of_experience: 0,
    place: '',
    specialization: '',
    passout_year: null
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (!user || user.role !== 'alumni') {
      navigate('/login');
      return;
    }

    const fetchProfile = async () => {
      try {
        setLoading(true);
        const response = await profileAPI.getProfile();
        
        // Get alumni-specific data
        const alumniData = response.data?.Alumni || {};
        setProfile({
          company: alumniData.company || '',
          designation: alumniData.designation || '',
          years_of_experience: alumniData.years_of_experience || 0,
          place: alumniData.place || '',
          specialization: alumniData.specialization || '',
          passout_year: alumniData.passout_year || null
        });
      } catch (err) {
        setError('Failed to load profile');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [navigate, user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setProfile((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');

    try {
      await alumniAPI.updateAlumni(user.id, profile);
      setSuccess('Profile updated successfully!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update profile');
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
      <DashboardLayout title="My Profile" user={user} onLogout={handleLogout}>
        <div style={{ textAlign: 'center', padding: '2rem' }}>Loading profile...</div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="My Profile" user={user} onLogout={handleLogout}>
      <ProfileCard title="Alumni Profile Information">
        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        <form onSubmit={handleSubmit} className="profile-form">
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="name">Name (Read-only)</label>
              <input
                type="text"
                id="name"
                value={user.name}
                disabled
                className="form-input-disabled"
              />
            </div>

            <div className="form-group">
              <label htmlFor="email">Email (Read-only)</label>
              <input
                type="email"
                id="email"
                value={user.email}
                disabled
                className="form-input-disabled"
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="company">Company *</label>
              <input
                type="text"
                id="company"
                name="company"
                value={profile.company}
                onChange={handleChange}
                required
                placeholder="e.g., Google, Microsoft"
              />
            </div>

            <div className="form-group">
              <label htmlFor="designation">Designation *</label>
              <input
                type="text"
                id="designation"
                name="designation"
                value={profile.designation}
                onChange={handleChange}
                required
                placeholder="e.g., Senior Software Engineer"
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="years_of_experience">Years of Experience</label>
              <input
                type="number"
                id="years_of_experience"
                name="years_of_experience"
                value={profile.years_of_experience}
                onChange={handleChange}
                min="0"
                max="50"
              />
            </div>

            <div className="form-group">
              <label htmlFor="place">Location</label>
              <input
                type="text"
                id="place"
                name="place"
                value={profile.place}
                onChange={handleChange}
                placeholder="e.g., New York, USA"
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="specialization">Specialization</label>
              <input
                type="text"
                id="specialization"
                name="specialization"
                value={profile.specialization}
                onChange={handleChange}
                placeholder="e.g., Full Stack Development"
              />
            </div>

            <div className="form-group">
              <label htmlFor="passout_year">Passout Year</label>
              <input
                type="number"
                id="passout_year"
                name="passout_year"
                value={profile.passout_year || ''}
                onChange={handleChange}
                min="1970"
                max={new Date().getFullYear()}
                placeholder="e.g., 2015"
              />
            </div>
          </div>

          <div className="form-actions">
            <button
              type="submit"
              disabled={saving}
              className="btn btn-primary"
            >
              {saving ? 'Saving...' : 'Update Profile'}
            </button>
          </div>
        </form>
      </ProfileCard>

      <style jsx="true">{`
        .alert {
          padding: 1rem;
          border-radius: 0.5rem;
          margin-bottom: 1.5rem;
          font-weight: 500;
        }
        .alert-error {
          background: #fee;
          color: #c33;
          border: 1px solid #fcc;
        }
        .alert-success {
          background: #efe;
          color: #3a3;
          border: 1px solid #cfc;
        }
        .profile-form {
          max-width: 900px;
        }
        .form-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1.5rem;
          margin-bottom: 1.5rem;
        }
        @media (max-width: 768px) {
          .form-row {
            grid-template-columns: 1fr;
          }
        }
        .form-group {
          display: flex;
          flex-direction: column;
        }
        .form-group label {
          margin-bottom: 0.5rem;
          font-weight: 600;
          color: var(--text-strong, #222);
          font-size: 0.95rem;
        }
        .form-group input {
          padding: 0.75rem;
          border: 2px solid #e0e0e0;
          border-radius: 0.5rem;
          font-size: 1rem;
          transition: all 0.2s;
        }
        .form-group input:focus {
          outline: none;
          border-color: var(--brand, #4f46e5);
          box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.1);
        }
        .form-input-disabled {
          background: #f5f5f5;
          color: #666;
          cursor: not-allowed;
        }
        .form-actions {
          margin-top: 2rem;
          display: flex;
          gap: 1rem;
        }
        .btn {
          padding: 0.75rem 2rem;
          border: none;
          border-radius: 0.5rem;
          font-size: 1rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
        }
        .btn-primary {
          background: var(--brand, #4f46e5);
          color: white;
        }
        .btn-primary:hover:not(:disabled) {
          background: #4338ca;
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(79, 70, 229, 0.3);
        }
        .btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }
      `}</style>
    </DashboardLayout>
  );
}
