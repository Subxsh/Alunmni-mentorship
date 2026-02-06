import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { mentorshipAPI, sessionAPI } from '../api/apiService';
import { Navbar, Footer } from '../components/shared';

export default function AlumniDashboard() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [requests, setRequests] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('requests');

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    fetchData();
  }, [user, navigate]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [reqRes, sesRes] = await Promise.all([
        mentorshipAPI.getRequests({ status: 'pending' }),
        sessionAPI.getSessions({ status: 'scheduled' })
      ]);
      setRequests(reqRes.data.requests || []);
      setSessions(sesRes.data.sessions || []);
    } catch (err) {
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAccept = async (requestId) => {
    try {
      await mentorshipAPI.acceptRequest(requestId);
      alert('✅ Request accepted successfully!');
      fetchData();
    } catch (err) {
      console.error('Error accepting request:', err);
      alert('❌ Error accepting request');
    }
  };

  const handleReject = async (requestId) => {
    const reason = prompt('Enter rejection reason (optional):');
    if (reason !== null) {
      try {
        await mentorshipAPI.rejectRequest(requestId, { rejection_reason: reason });
        alert('✓ Request rejected');
        fetchData();
      } catch (err) {
        console.error('Error rejecting request:', err);
        alert('❌ Error rejecting request');
      }
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const StatCard = ({ icon, number, label, color }) => (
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
    </div>
  );

  const RequestCard = ({ request }) => (
    <div style={{
      background: 'white',
      borderRadius: '16px',
      padding: '1.5rem',
      boxShadow: '0 4px 15px rgba(0,0,0,0.08)',
      border: '1px solid #e5e7eb',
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
        <div style={{ flex: 1 }}>
          <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1.1rem', color: '#1a1a1a' }}>
            📚 {request.student?.name}
          </h3>
          <p style={{ margin: '0.5rem 0', color: '#666', fontSize: '0.9rem', lineHeight: 1.5 }}>
            {request.message}
          </p>
          <p style={{ margin: '0.5rem 0 0 0', color: '#999', fontSize: '0.8rem' }}>
            📅 Requested: {new Date(request.created_at).toLocaleDateString()}
          </p>
        </div>
      </div>
      <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.5rem' }}>
        <button 
          onClick={() => handleAccept(request.id)}
          style={{
            flex: 1,
            padding: '0.75rem 1rem',
            background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            fontWeight: '600',
            cursor: 'pointer',
            transition: 'all 0.3s',
            fontSize: '0.9rem'
          }}
          onMouseEnter={(e) => {
            e.target.style.transform = 'translateY(-2px)';
            e.target.style.boxShadow = '0 8px 20px rgba(16, 185, 129, 0.3)';
          }}
          onMouseLeave={(e) => {
            e.target.style.transform = 'translateY(0)';
            e.target.style.boxShadow = 'none';
          }}
        >
          ✅ Accept
        </button>
        <button 
          onClick={() => handleReject(request.id)}
          style={{
            flex: 1,
            padding: '0.75rem 1rem',
            background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            fontWeight: '600',
            cursor: 'pointer',
            transition: 'all 0.3s',
            fontSize: '0.9rem'
          }}
          onMouseEnter={(e) => {
            e.target.style.transform = 'translateY(-2px)';
            e.target.style.boxShadow = '0 8px 20px rgba(239, 68, 68, 0.3)';
          }}
          onMouseLeave={(e) => {
            e.target.style.transform = 'translateY(0)';
            e.target.style.boxShadow = 'none';
          }}
        >
          ❌ Reject
        </button>
      </div>
    </div>
  );

  const SessionCard = ({ session }) => (
    <div style={{
      background: 'white',
      borderRadius: '16px',
      padding: '1.5rem',
      boxShadow: '0 4px 15px rgba(0,0,0,0.08)',
      border: '1px solid #e5e7eb',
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
          <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1.1rem', color: '#1a1a1a' }}>
            👤 {session.student?.name}
          </h3>
          <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem', flexWrap: 'wrap' }}>
            <span style={{ color: '#666', fontSize: '0.9rem' }}>📅 {new Date(session.session_date).toLocaleDateString()}</span>
            <span style={{
              display: 'inline-block',
              padding: '0.4rem 0.8rem',
              background: '#dbeafe',
              color: '#1e40af',
              borderRadius: '6px',
              fontSize: '0.85rem',
              fontWeight: '600'
            }}>
              {session.mode === 'video' ? '📹' : session.mode === 'audio' ? '🎙️' : '🤝'} {session.mode?.charAt(0).toUpperCase() + session.mode?.slice(1)}
            </span>
          </div>
        </div>
        <button 
          onClick={() => navigate(`/session/${session.id}`)}
          style={{
            padding: '0.75rem 1.5rem',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            fontWeight: '600',
            cursor: 'pointer',
            transition: 'all 0.3s',
            fontSize: '0.9rem'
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
          View Details →
        </button>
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
                🎓 Alumni Dashboard
              </h1>
              <p style={{ margin: 0, fontSize: '1.1rem', opacity: 0.9 }}>
                Welcome back, <strong>{user?.name}!</strong>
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
        {/* Stats Section */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem', marginBottom: '3rem' }}>
          <StatCard icon="⏳" number={requests.filter(r => r.status === 'pending').length} label="Pending Requests" color="#f59e0b" />
          <StatCard icon="👥" number={requests.filter(r => r.status === 'accepted').length} label="Active Students" color="#10b981" />
          <StatCard icon="📅" number={sessions.length} label="Scheduled Sessions" color="#667eea" />
        </div>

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
          {['requests', 'sessions', 'profile'].map(tab => (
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
              {tab === 'requests' && '⏳ Pending Requests'}
              {tab === 'sessions' && '📅 Sessions'}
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
                <p style={{ color: '#999', fontSize: '1.1rem' }}>Loading requests...</p>
              </div>
            ) : requests.length === 0 ? (
              <div style={{
                background: 'white',
                borderRadius: '16px',
                padding: '3rem 1rem',
                textAlign: 'center',
                boxShadow: '0 2px 8px rgba(0,0,0,0.05)'
              }}>
                <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>✨</div>
                <p style={{ color: '#999', fontSize: '1.1rem' }}>
                  You're all caught up! No pending mentorship requests.
                </p>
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
                <p style={{ color: '#999', fontSize: '1.1rem' }}>Loading sessions...</p>
              </div>
            ) : sessions.length === 0 ? (
              <div style={{
                background: 'white',
                borderRadius: '16px',
                padding: '3rem 1rem',
                textAlign: 'center',
                boxShadow: '0 2px 8px rgba(0,0,0,0.05)'
              }}>
                <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📅</div>
                <p style={{ color: '#999', fontSize: '1.1rem' }}>
                  No scheduled sessions yet. Accept requests to get started!
                </p>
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
            <div style={{
              background: 'white',
              borderRadius: '16px',
              padding: '2rem',
              boxShadow: '0 4px 15px rgba(0,0,0,0.08)',
              maxWidth: '600px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', marginBottom: '2rem' }}>
                <div style={{
                  width: '80px',
                  height: '80px',
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'white',
                  fontSize: '2.5rem',
                  marginRight: '1.5rem'
                }}>
                  {user?.name?.[0]}
                </div>
                <div>
                  <h2 style={{ margin: 0, fontSize: '1.5rem', color: '#1a1a1a' }}>{user?.name}</h2>
                  <p style={{ margin: '0.5rem 0 0 0', color: '#666' }}>{user?.email}</p>
                </div>
              </div>
              
              <div style={{ marginBottom: '1.5rem', paddingBottom: '1.5rem', borderBottom: '1px solid #e5e7eb' }}>
                <p style={{ margin: 0, color: '#666', fontSize: '0.9rem', marginBottom: '0.5rem' }}>Account Type</p>
                <div style={{
                  display: 'inline-block',
                  padding: '0.5rem 1rem',
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  color: 'white',
                  borderRadius: '8px',
                  fontWeight: '600',
                  fontSize: '0.9rem'
                }}>
                  🎓 {user?.role === 'alumni' ? 'Alumni' : 'Admin'}
                </div>
              </div>

              <button 
                onClick={() => navigate('/profile')}
                style={{
                  width: '100%',
                  padding: '1rem',
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  fontSize: '1rem',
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
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
