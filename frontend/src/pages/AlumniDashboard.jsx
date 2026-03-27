import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { mentorshipAPI, messageAPI, alumniAPI } from '../api/apiService';
import DashboardLayout from '../components/layout/DashboardLayout';
import DashboardHeader from '../components/layout/DashboardHeader';
import InfoCard from '../components/layout/InfoCard';
import ProfileCard from '../components/layout/ProfileCard';
import '../styles/studentDashboard.css';

export default function AlumniDashboard() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [stats, setStats] = useState({
    pendingRequests: 0,
    acceptedRequests: 0,
    unreadMessages: 0
  });
  const [profile, setProfile] = useState(null);
  const [recentRequests, setRecentRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || user.role !== 'alumni') {
      navigate('/login');
      return;
    }
    fetchDashboardData();
  }, [user, navigate]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      

      const [pendingRes, acceptedRes, convRes, alumniProfileRes] = await Promise.all([
        mentorshipAPI.getRequests({ status: 'pending' }),
        mentorshipAPI.getRequests({ status: 'accepted' }),
        messageAPI.getConversations(),
        alumniAPI.getAlumniProfile(user.id)
      ]);
      const pendingRequests = pendingRes.data.requests || [];
      const acceptedRequests = acceptedRes.data.requests || [];
      const conversations = convRes.data.data || [];
      const unreadCount = conversations.reduce((sum, conv) => sum + conv.unreadCount, 0);

      // alumniAPI.getAlumniProfile returns the profile object directly
      setProfile(alumniProfileRes.data || null);

      setStats({
        pendingRequests: pendingRequests.length,
        acceptedRequests: acceptedRequests.length,
        unreadMessages: unreadCount
      });

      // Show latest 3 pending requests
      setRecentRequests(pendingRequests.slice(0, 3));
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  if (loading) {
    return (
      <DashboardLayout title="Alumni Dashboard" user={user} onLogout={handleLogout}>
        <div style={{ textAlign: 'center', padding: '3rem' }}>Loading dashboard...</div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Alumni Dashboard" user={user} onLogout={handleLogout}>
      <div className="student-dashboard" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        <DashboardHeader
          icon="🎓"
          title="Alumni Dashboard"
          subtitle="Welcome back,"
          userName={`${user?.name || ''}!`}
          actionLabel="🚪 Logout"
          onAction={handleLogout}
        />

      <main style={{ maxWidth: '1200px', margin: '0 auto', width: '100%', padding: '0 1rem', flex: 1, marginBottom: '2rem' }}>
      <section className="layout-card-grid" style={{ marginTop: '1.5rem' }}>
        <InfoCard
          icon="📬"
          title="Pending Requests"
          value={stats.pendingRequests}
          subtitle="Awaiting your response"
        />
        <InfoCard
          icon="✅"
          title="Active Mentorships"
          value={stats.acceptedRequests}
          subtitle="Currently mentoring"
        />
        <InfoCard
          icon="💬"
          title="Unread Messages"
          value={stats.unreadMessages}
          subtitle="New messages"
        />
      </section>

      <ProfileCard title="Quick Actions" style={{ marginTop: '1.5rem' }}>
        <div className="quick-actions-grid">
          <button
            className="action-card"
            onClick={() => navigate('/alumni/profile')}
          >
            <div className="action-icon">👤</div>
            <h3>My Profile</h3>
            <p>View and update your information</p>
          </button>

          <button
            className="action-card"
            onClick={() => navigate('/alumni/requests')}
          >
            <div className="action-icon">📋</div>
            <h3>Mentorship Requests</h3>
            <p>Review student requests</p>
            {stats.pendingRequests > 0 && (
              <span className="badge">{stats.pendingRequests}</span>
            )}
          </button>

          <button
            className="action-card"
            onClick={() => navigate('/alumni/messages')}
          >
            <div className="action-icon">💬</div>
            <h3>Messages</h3>
            <p>Chat with your mentees</p>
            {stats.unreadMessages > 0 && (
              <span className="badge">{stats.unreadMessages}</span>
            )}
          </button>
        </div>
      </ProfileCard>



      {/* Recent Requests Preview */}
      {recentRequests.length > 0 && (
        <ProfileCard title="Recent Requests" style={{ marginTop: '1.5rem' }}>
          <div className="recent-requests">
            {recentRequests.map((request) => (
              <div key={request.id} className="mini-request-card">
                <div className="mini-request-info">
                  <div className="student-avatar-mini">
                    {request.student?.name?.charAt(0).toUpperCase() || 'S'}
                  </div>
                  <div>
                    <h4>{request.student?.name || 'Student'}</h4>
                    <p>{request.message?.substring(0, 60)}...</p>
                  </div>
                </div>
                <button
                  className="view-btn"
                  onClick={() => navigate('/alumni/requests')}
                >
                  View →
                </button>
              </div>
            ))}
          </div>
          <div style={{ textAlign: 'center', marginTop: '1rem' }}>
            <button
              className="btn-link"
              onClick={() => navigate('/alumni/requests')}
            >
              View All Requests →
            </button>
          </div>
        </ProfileCard>
      )}
      </main>
      </div>

      <style jsx="true">{`
        .quick-actions-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 1.5rem;
        }
        .alumni-profile-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
          gap: 0.8rem;
        }
        .alumni-profile-item {
          padding: 0.8rem;
          border: 1px solid rgba(148, 163, 184, 0.2);
          border-radius: 12px;
          background: rgba(15, 23, 42, 0.55);
          display: grid;
          gap: 0.25rem;
        }
        .alumni-profile-item span {
          color: #a7b2c6;
          font-size: 0.82rem;
          text-transform: uppercase;
          letter-spacing: 0.06em;
        }
        .alumni-profile-item strong {
          color: #e8edf7;
          font-size: 1rem;
        }
        .action-card {
          background: rgba(20, 28, 45, 0.9);
          border: 1px solid rgba(148, 163, 184, 0.2);
          border-radius: 1rem;
          padding: 2rem 1.5rem;
          cursor: pointer;
          transition: all 0.3s;
          position: relative;
          text-align: center;
        }
        .action-card:hover {
          transform: translateY(-4px);
          border-color: rgba(124, 140, 255, 0.45);
          box-shadow: 0 12px 24px rgba(8, 12, 22, 0.45);
        }
        .action-icon {
          font-size: 3rem;
          margin-bottom: 1rem;
        }
        .action-card h3 {
          margin: 0 0 0.5rem;
          font-size: 1.25rem;
          color: #e8edf7;
        }
        .action-card p {
          margin: 0;
          color: #a7b2c6;
          font-size: 0.95rem;
        }
        .badge {
          position: absolute;
          top: 1rem;
          right: 1rem;
          background: #ef4444;
          color: white;
          border-radius: 50%;
          width: 32px;
          height: 32px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
          font-size: 0.9rem;
        }
        .recent-requests {
          display: grid;
          gap: 1rem;
        }
        .mini-request-card {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 1rem;
          background: rgba(20, 28, 45, 0.9);
          border-radius: 0.75rem;
          border: 1px solid rgba(148, 163, 184, 0.2);
          transition: all 0.2s;
        }
        .mini-request-card:hover {
          border-color: rgba(124, 140, 255, 0.45);
          box-shadow: 0 8px 18px rgba(8, 12, 22, 0.4);
        }
        .mini-request-info {
          display: flex;
          align-items: center;
          gap: 1rem;
          flex: 1;
        }
        .student-avatar-mini {
          width: 48px;
          height: 48px;
          border-radius: 50%;
          background: linear-gradient(135deg, var(--brand, #4f46e5), #7c3aed);
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
          font-size: 1.25rem;
          flex-shrink: 0;
        }
        .mini-request-info h4 {
          margin: 0 0 0.25rem;
          font-size: 1rem;
          color: #e8edf7;
        }
        .mini-request-info p {
          margin: 0;
          font-size: 0.9rem;
          color: #a7b2c6;
        }
        .view-btn {
          padding: 0.5rem 1.5rem;
          background: var(--brand, #4f46e5);
          color: white;
          border: none;
          border-radius: 0.5rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
        }
        .view-btn:hover {
          background: #4338ca;
        }
        .btn-link {
          background: none;
          border: none;
          color: #7c8cff;
          font-weight: 600;
          cursor: pointer;
          padding: 0.5rem 1rem;
          transition: all 0.2s;
        }
        .btn-link:hover {
          text-decoration: underline;
        }
      `}</style>
    </DashboardLayout>
  );
}
