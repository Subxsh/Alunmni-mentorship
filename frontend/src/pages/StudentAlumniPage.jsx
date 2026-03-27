import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../components/layout/DashboardLayout';
import DashboardCard from '../components/layout/DashboardCard';
import ProfileCard from '../components/layout/ProfileCard';
import { alumniAPI } from '../api/apiService';
import MentorshipRequestButton from './MentorshipRequestButton';
import { mentorshipAPI } from '../api/apiService';
import { useAuth } from '../context/AuthContext';

export default function StudentAlumniPage() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [alumni, setAlumni] = useState([]);
  const [myRequests, setMyRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user || user.role !== 'student') {
      navigate('/login');
      return;
    }

    const fetchData = async () => {
      try {
        setLoading(true);
        setError('');
        const [alumniRes, requestsRes] = await Promise.all([
          alumniAPI.getAlumni(),
          mentorshipAPI.getStudentRequests()
        ]);
        const payload = Array.isArray(alumniRes.data) ? alumniRes.data : alumniRes.data.data || [];
        setAlumni(payload);
        setMyRequests(requestsRes.data.requests || []);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load alumni directory.');
        setAlumni([]);
        setMyRequests([]);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [navigate, user]);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <DashboardLayout title="Student Alumni Directory" user={user} onLogout={handleLogout}>
      <section className="layout-card-grid" style={{ marginBottom: '1rem' }}>
        <DashboardCard icon="📇" title="Directory" value={alumni.length} subtitle="Listed alumni" />
        <DashboardCard icon="🏢" title="Companies" value={new Set(alumni.map((item) => item.company).filter(Boolean)).size} subtitle="Hiring networks" />
      </section>

      <ProfileCard title="Alumni Directory">
        <section className="student-alumni-toolbar">
          <h2>Student to Alumni Directory</h2>
          <span className="alumni-state">Total Alumni: {alumni.length}</span>
        </section>

        {loading && <div className="alumni-state">Loading alumni profiles...</div>}
        {!loading && error && <div className="alumni-state">{error}</div>}

        {!loading && !error && (
          <section className="student-alumni-grid">
            {alumni.map((item) => (
              <article key={item.id || item.email} className="alumni-directory-card">
                <div className="alumni-avatar">{(item.name || 'A').charAt(0).toUpperCase()}</div>
                <h3 className="alumni-name">{item.name}</h3>
                <p className="alumni-role">
                  {item.designation || 'Professional'} at {item.company || 'Company N/A'}
                </p>

                <div className="alumni-meta">
                  <span><strong>Company:</strong> {item.company || 'N/A'}</span>
                  <span><strong>Experience:</strong> {item.years_of_experience ?? 0} years</span>
                  <span><strong>Specialization:</strong> {item.specialization || 'N/A'}</span>
                  <span><strong>Location:</strong> {item.place || 'N/A'}</span>
                  <span><strong>Passout Year:</strong> {item.passout_year || 'N/A'}</span>
                  <span><strong>Email:</strong> {item.email || 'N/A'}</span>
                </div>

                {/* Mentorship Request Button - prevent duplicate requests */}
                {user && user.id !== item.user_id && (() => {
                  const existing = myRequests.find(
                    (req) => req.alumni_id === item.user_id && ['pending', 'accepted'].includes(req.status)
                  );
                  return (
                    <MentorshipRequestButton
                      alumniId={item.user_id}
                      alumniName={item.name}
                      disabled={!!existing}
                      status={existing?.status}
                    />
                  );
                })()}
              </article>
            ))}
          </section>
        )}
      </ProfileCard>
    </DashboardLayout>
  );
}
