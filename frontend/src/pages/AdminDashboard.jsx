import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { adminAPI } from '../api/apiService';
import { Navbar, Footer } from '../components/shared';

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [analytics, setAnalytics] = useState(null);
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
      const res = await adminAPI.getAnalytics();
      setAnalytics(res.data.analytics || {
        users: { total: 0, students: 0, alumni: 0, admins: 0 },
        mentorship: { totalRequests: 0, accepted: 0, rejected: 0, acceptanceRate: 0 },
        sessions: { total: 0, completed: 0, completionRate: 0 },
        feedback: { total: 0, avgRating: 0 }
      });
    } catch (err) {
      console.error('Error fetching analytics:', err);
      setAnalytics({
        users: { total: 0, students: 0, alumni: 0, admins: 0 },
        mentorship: { totalRequests: 0, accepted: 0, rejected: 0, acceptanceRate: 0 },
        sessions: { total: 0, completed: 0, completionRate: 0 },
        feedback: { total: 0, avgRating: 0 }
      });
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const StatCard = ({ icon, number, label, color, trend }) => (
    <div style={{
      background: 'white',
      borderRadius: '16px',
      padding: '1.5rem',
      textAlign: 'center',
      boxShadow: '0 4px 15px rgba(0,0,0,0.08)',
      border: `3px solid ${color}20`,
      transition: 'all 0.3s ease'
    }}
    onMouseEnter={(e) => {
      e.currentTarget.style.transform = 'translateY(-5px)';
      e.currentTarget.style.boxShadow = '0 8px 25px rgba(0,0,0,0.12)';
    }}
    onMouseLeave={(e) => {
      e.currentTarget.style.transform = 'translateY(0)';
      e.currentTarget.style.boxShadow = '0 4px 15px rgba(0,0,0,0.08)';
    }}
    >
      <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>{icon}</div>
      <div style={{ fontSize: '2rem', fontWeight: '700', color: color, marginBottom: '0.5rem' }}>{number}</div>
      <div style={{ color: '#666', fontSize: '0.9rem', fontWeight: '500' }}>{label}</div>
      {trend && <div style={{ color: '#10b981', fontSize: '0.8rem', marginTop: '0.5rem', fontWeight: '600' }}>{trend}</div>}
    </div>
  );

  const AnalyticsCard = ({ icon, title, stats }) => (
    <div style={{
      background: 'white',
      borderRadius: '16px',
      padding: '2rem',
      boxShadow: '0 4px 15px rgba(0,0,0,0.08)',
      border: '1px solid #e5e7eb',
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
        <h3 style={{ margin: 0, fontSize: '1.2rem', color: '#1a1a1a', fontWeight: '700' }}>{title}</h3>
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
            <span style={{ color: '#666', fontWeight: '500', fontSize: '0.95rem' }}>{stat.label}</span>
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
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: '#f8f9fa' }}>
      <Navbar />

      {/* Hero Section */}
      <div style={{
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        color: 'white',
        padding: '2rem 1rem',
        marginBottom: '2rem'
      }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h1 style={{ margin: '0 0 0.5rem 0', fontSize: '2.5rem', fontWeight: '800' }}>
                🔧 Admin Dashboard
              </h1>
              <p style={{ margin: 0, fontSize: '1.1rem', opacity: 0.9 }}>
                System Overview & Analytics - <strong>{user?.name}</strong>
              </p>
            </div>
            <button 
              onClick={handleLogout}
              style={{
                padding: '0.75rem 1.5rem',
                background: 'rgba(255, 255, 255, 0.2)',
                color: 'white',
                border: '2px solid white',
                borderRadius: '8px',
                fontWeight: '600',
                cursor: 'pointer',
                transition: 'all 0.3s',
                fontSize: '1rem'
              }}
              onMouseEnter={(e) => {
                e.target.style.background = 'white';
                e.target.style.color = '#667eea';
              }}
              onMouseLeave={(e) => {
                e.target.style.background = 'rgba(255, 255, 255, 0.2)';
                e.target.style.color = 'white';
              }}
            >
              🚪 Logout
            </button>
          </div>
        </div>
      </div>

      <main style={{ maxWidth: '1200px', margin: '0 auto', width: '100%', padding: '0 1rem', flex: 1, marginBottom: '2rem' }}>
        {/* Key Metrics */}
        {!loading && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem', marginBottom: '3rem' }}>
            <StatCard icon="👥" number={analytics?.users?.total || 0} label="Total Users" color="#667eea" trend={`${analytics?.users?.students || 0} students`} />
            <StatCard icon="🤝" number={analytics?.mentorship?.totalRequests || 0} label="Mentorship Requests" color="#f59e0b" trend={`${analytics?.mentorship?.acceptanceRate || 0}% accepted`} />
            <StatCard icon="📅" number={analytics?.sessions?.total || 0} label="Total Sessions" color="#10b981" trend={`${analytics?.sessions?.completionRate || 0}% completed`} />
            <StatCard icon="⭐" number={parseFloat(analytics?.feedback?.avgRating || 0).toFixed(1)} label="Avg Rating" color="#ec4899" trend={`${analytics?.feedback?.total || 0} reviews`} />
          </div>
        )}

        {/* Tabs Navigation */}
        <div style={{
          background: 'white',
          borderRadius: '16px',
          marginBottom: '2rem',
          padding: '0 1rem',
          boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
          display: 'flex',
          borderBottom: '2px solid #e5e7eb'
        }}>
          {['overview', 'users', 'mentorship'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              style={{
                padding: '1.2rem 1.5rem',
                border: 'none',
                background: 'none',
                cursor: 'pointer',
                fontWeight: activeTab === tab ? '700' : '500',
                color: activeTab === tab ? '#667eea' : '#999',
                borderBottom: activeTab === tab ? '3px solid #667eea' : 'none',
                transition: 'all 0.3s',
                fontSize: '1rem',
                marginBottom: '-2px'
              }}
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
            <div style={{
              background: 'white',
              borderRadius: '16px',
              padding: '3rem 2rem',
              textAlign: 'center',
              boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
              border: '2px dashed #e5e7eb'
            }}>
              <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>👥</div>
              <h3 style={{ fontSize: '1.2rem', color: '#1a1a1a', marginBottom: '0.5rem', fontWeight: '700' }}>
                User Management Coming Soon
              </h3>
              <p style={{ color: '#666', marginBottom: '1.5rem', lineHeight: 1.6 }}>
                Advanced user management features including:<br/>
                User approvals • Role assignments • Activity logs • User suspension
              </p>
              <button 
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
                📋 View Detailed Report
              </button>
            </div>
          </div>
        )}

        {activeTab === 'mentorship' && (
          <div>
            <div style={{
              background: 'white',
              borderRadius: '16px',
              padding: '3rem 2rem',
              textAlign: 'center',
              boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
              border: '2px dashed #e5e7eb'
            }}>
              <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🤝</div>
              <h3 style={{ fontSize: '1.2rem', color: '#1a1a1a', marginBottom: '0.5rem', fontWeight: '700' }}>
                Mentorship Management Coming Soon
              </h3>
              <p style={{ color: '#666', marginBottom: '1.5rem', lineHeight: 1.6 }}>
                Monitor and manage mentorship activities:<br/>
                Approve mentors • Review feedback • Match students & alumni • Analytics reports
              </p>
              <button 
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
                📊 View Analytics
              </button>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
