import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { adminAPI } from '../api/apiService';
import DashboardLayout from '../components/layout/DashboardLayout';
import DashboardHeader from '../components/layout/DashboardHeader';
import InfoCard from '../components/layout/InfoCard';
import ProfileCard from '../components/layout/ProfileCard';
import '../styles/studentDashboard.css';

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [analytics, setAnalytics] = useState(null);
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    if (!user || user.role !== 'admin') {
      navigate('/login');
      return;
    }
    fetchAnalytics();
  }, [user, navigate]);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const [res, healthRes] = await Promise.all([
        adminAPI.getAnalytics(),
        adminAPI.getHealthReport()
      ]);
      setAnalytics(res.data.analytics || {
        users: { total: 0, students: 0, alumni: 0, admins: 0 },
        mentorship: { totalRequests: 0, accepted: 0, rejected: 0, acceptanceRate: 0 },
        sessions: { total: 0, completed: 0, completionRate: 0 },
        feedback: { total: 0, avgRating: 0 }
      });
      setHealth(healthRes.data.report || { resources: 0 });
    } catch (err) {
      console.error('Error fetching analytics:', err);
      setAnalytics({
        users: { total: 0, students: 0, alumni: 0, admins: 0 },
        mentorship: { totalRequests: 0, accepted: 0, rejected: 0, acceptanceRate: 0 },
        sessions: { total: 0, completed: 0, completionRate: 0 },
        feedback: { total: 0, avgRating: 0 }
      });
      setHealth({ resources: 0 });
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const AnalyticsCard = ({ icon, title, stats }) => (
    <div className="sd-card" style={{
      borderRadius: '16px',
      padding: '2rem',
      transition: 'all 0.3s ease'
    }}
    onMouseEnter={(e) => {
      e.currentTarget.style.transform = 'translateY(-3px)';
      e.currentTarget.style.boxShadow = '0 8px 25px rgba(0,0,0,0.12)';
    }}
    onMouseLeave={(e) => {
      e.currentTarget.style.transform = 'translateY(0)';
      e.currentTarget.style.boxShadow = '0 4px 15px rgba(0,0,0,0.08)';
    }}
    >
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: '1.5rem', fontSize: '1.8rem' }}>
        <span style={{ marginRight: '0.75rem' }}>{icon}</span>
        <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: '700' }}>{title}</h3>
      </div>
      <div style={{ display: 'grid', gap: '1rem' }}>
        {stats.map((stat, idx) => (
          <div key={idx} style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingBottom: '1rem',
            borderBottom: idx < stats.length - 1 ? '1px solid #f0f0f0' : 'none'
          }}>
            <span style={{ fontWeight: '500', fontSize: '0.95rem' }}>{stat.label}</span>
            <span style={{
              fontWeight: '700',
              fontSize: '1.2rem',
              color: stat.color || '#667eea',
              background: (stat.color || '#667eea') + '15',
              padding: '0.4rem 0.8rem',
              borderRadius: '8px'
            }}>
              {stat.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <DashboardLayout title="Admin Dashboard" user={user} onLogout={handleLogout}>
      <div className="student-dashboard" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <DashboardHeader
        icon="🔧"
        title="Admin Dashboard"
        subtitle="System overview and analytics for"
        userName={user?.name}
        actionLabel="🚪 Logout"
        onAction={handleLogout}
      />

      <main style={{ maxWidth: '1200px', margin: '0 auto', width: '100%', padding: '0 1rem', flex: 1, marginBottom: '2rem' }}>
        {!loading && (
          <section className="layout-card-grid" style={{ marginBottom: '2rem' }}>
            <InfoCard icon="👨‍🎓" title="Total Students" value={analytics?.users?.students || 0} subtitle="Registered student users" />
            <InfoCard icon="🎓" title="Total Alumni" value={analytics?.users?.alumni || 0} subtitle="Registered alumni users" />
            <InfoCard icon="📬" title="Pending Mentorship Requests" value={analytics?.mentorship?.pending || 0} subtitle="Awaiting response" />
            <InfoCard icon="📚" title="Resources Uploaded" value={health?.resources || 0} subtitle="Total uploaded resources" />
            <InfoCard icon="⭐" title="Feedback Count" value={analytics?.feedback?.total || 0} subtitle="Total submitted feedback" />
          </section>
        )}

        {!loading && (
          <ProfileCard title="Admin Profile" style={{ marginBottom: '2rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.8rem' }}>
              <div className="sd-section-card" style={{ padding: '0.85rem', borderRadius: '12px' }}><strong>Name:</strong> {user?.name || '-'}</div>
              <div className="sd-section-card" style={{ padding: '0.85rem', borderRadius: '12px' }}><strong>Role:</strong> Admin</div>
              <div className="sd-section-card" style={{ padding: '0.85rem', borderRadius: '12px' }}><strong>Total Users:</strong> {analytics?.users?.total || 0}</div>
            </div>
          </ProfileCard>
        )}

        {/* Tabs Navigation */}
        <div className="sd-tabs" style={{
          borderRadius: '16px',
          marginBottom: '2rem',
          padding: '0 1rem',
          display: 'flex'
        }}>
          {['overview', 'users', 'mentorship'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`sd-tab ${activeTab === tab ? 'sd-tab-active' : ''}`}
            >
              {tab === 'overview' && '📊 Overview'}
              {tab === 'users' && '👥 Users'}
              {tab === 'mentorship' && '🤝 Mentorship'}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        {activeTab === 'overview' && (
          <div>
            {loading ? (
              <div style={{ textAlign: 'center', padding: '3rem 1rem' }}>
                <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>⏳</div>
                <p style={{ color: '#999', fontSize: '1.1rem' }}>Loading analytics...</p>
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
                <AnalyticsCard
                  icon="👥"
                  title="User Statistics"
                  stats={[
                    { label: 'Total Users', value: analytics?.users?.total || 0 },
                    { label: 'Students', value: analytics?.users?.students || 0, color: '#3b82f6' },
                    { label: 'Alumni', value: analytics?.users?.alumni || 0, color: '#10b981' },
                    { label: 'Admins', value: analytics?.users?.admins || 0, color: '#667eea' }
                  ]}
                />
                <AnalyticsCard
                  icon="🤝"
                  title="Mentorship Analytics"
                  stats={[
                    { label: 'Total Requests', value: analytics?.mentorship?.totalRequests || 0 },
                    { label: 'Accepted', value: analytics?.mentorship?.accepted || 0, color: '#10b981' },
                    { label: 'Rejected', value: analytics?.mentorship?.rejected || 0, color: '#ef4444' },
                    { label: 'Acceptance Rate', value: `${analytics?.mentorship?.acceptanceRate || 0}%`, color: '#f59e0b' }
                  ]}
                />
                <AnalyticsCard
                  icon="📅"
                  title="Session Analytics"
                  stats={[
                    { label: 'Total Sessions', value: analytics?.sessions?.total || 0 },
                    { label: 'Completed', value: analytics?.sessions?.completed || 0, color: '#10b981' },
                    { label: 'Completion Rate', value: `${analytics?.sessions?.completionRate || 0}%`, color: '#667eea' }
                  ]}
                />
                <AnalyticsCard
                  icon="⭐"
                  title="Feedback Statistics"
                  stats={[
                    { label: 'Total Reviews', value: analytics?.feedback?.total || 0 },
                    { label: 'Avg Rating', value: `${parseFloat(analytics?.feedback?.avgRating || 0).toFixed(2)} / 5`, color: '#ec4899' }
                  ]}
                />
              </div>
            )}
          </div>
        )}

        {activeTab === 'users' && (
          <div>
            <div className="sd-card sd-empty" style={{
              borderRadius: '16px',
              padding: '3rem 2rem',
              textAlign: 'center',
              border: '2px dashed rgba(148, 163, 184, 0.4)'
            }}>
              <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>👥</div>
              <h3 style={{ fontSize: '1.2rem', marginBottom: '0.5rem', fontWeight: '700' }}>
                User Management Coming Soon
              </h3>
              <p style={{ marginBottom: '1.5rem', lineHeight: 1.6 }}>
                Advanced user management features including:<br/>
                User approvals • Role assignments • Activity logs • User suspension
              </p>
              <button 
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
                📋 View Detailed Report
              </button>
            </div>
          </div>
        )}

        {activeTab === 'mentorship' && (
          <div>
            <div className="sd-card sd-empty" style={{
              borderRadius: '16px',
              padding: '3rem 2rem',
              textAlign: 'center',
              border: '2px dashed rgba(148, 163, 184, 0.4)'
            }}>
              <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🤝</div>
              <h3 style={{ fontSize: '1.2rem', marginBottom: '0.5rem', fontWeight: '700' }}>
                Mentorship Management Coming Soon
              </h3>
              <p style={{ marginBottom: '1.5rem', lineHeight: 1.6 }}>
                Monitor and manage mentorship activities:<br/>
                Approve mentors • Review feedback • Match students & alumni • Analytics reports
              </p>
              <button 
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
                📊 View Analytics
              </button>
            </div>
          </div>
        )}
      </main>

      </div>
    </DashboardLayout>
  );
}
