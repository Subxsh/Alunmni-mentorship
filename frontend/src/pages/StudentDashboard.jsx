import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { mentorshipAPI, alumniAPI } from '../api/apiService';
import { Navbar, Footer } from '../components/shared';

export default function StudentDashboard() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [requests, setRequests] = useState([]);
  const [alumni, setAlumni] = useState([]);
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
      const [reqRes, alumniRes] = await Promise.all([
        mentorshipAPI.getStudentRequests(),
        alumniAPI.getAlumni({ limit: 6 })
      ]);
      setRequests(reqRes.data.requests || []);
      setAlumni(alumniRes.data.data || []);
    } catch (err) {
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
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
        <div>
          <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1.1rem', color: '#1a1a1a' }}>{request.alumni?.name}</h3>
          <p style={{ margin: 0, color: '#666', fontSize: '0.9rem' }}>{request.alumni?.Profile?.company}</p>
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
      <p style={{ margin: '0.5rem 0 1rem 0', color: '#666', fontSize: '0.9rem' }}>
        📅 Requested: {new Date(request.created_at).toLocaleDateString()}
      </p>
      {request.status === 'accepted' && (
        <button 
          onClick={() => navigate(`/schedule-session/${request.id}`)}
          style={{
            width: '100%',
            padding: '0.75rem 1rem',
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
          📅 Schedule Session
        </button>
      )}
    </div>
  );

  const AlumniCard = ({ alumni }) => (
    <div style={{
      background: 'white',
      borderRadius: '16px',
      padding: '1.5rem',
      boxShadow: '0 4px 15px rgba(0,0,0,0.08)',
      border: '1px solid #e5e7eb',
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
      transition: 'all 0.3s ease'
    }}
    onMouseEnter={(e) => {
      e.currentTarget.style.transform = 'translateY(-8px)';
      e.currentTarget.style.boxShadow = '0 12px 30px rgba(0,0,0,0.15)';
    }}
    onMouseLeave={(e) => {
      e.currentTarget.style.transform = 'translateY(0)';
      e.currentTarget.style.boxShadow = '0 4px 15px rgba(0,0,0,0.08)';
    }}
    >
      <div style={{ 
        width: '50px', 
        height: '50px', 
        borderRadius: '50%', 
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: 'white',
        fontSize: '1.5rem',
        marginBottom: '1rem'
      }}>
        {alumni.name?.[0]}
      </div>
      <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1.1rem', color: '#1a1a1a' }}>{alumni.name}</h3>
      <p style={{ margin: '0 0 0.5rem 0', color: '#667eea', fontWeight: '600', fontSize: '0.9rem' }}>
        {alumni.AlumniProfile?.specialization}
      </p>
      <p style={{ margin: '0 0 1rem 0', color: '#666', fontSize: '0.85rem', flex: 1 }}>
        {alumni.Profile?.company} • {alumni.AlumniProfile?.experience_years || 0} years
      </p>
      <button 
        onClick={() => navigate(`/alumni/${alumni.id}`)}
        style={{
          width: '100%',
          padding: '0.75rem 1rem',
          background: 'white',
          color: '#667eea',
          border: '2px solid #667eea',
          borderRadius: '8px',
          fontWeight: '600',
          cursor: 'pointer',
          transition: 'all 0.3s',
          fontSize: '0.9rem'
        }}
        onMouseEnter={(e) => {
          e.target.style.background = '#667eea';
          e.target.style.color = 'white';
        }}
        onMouseLeave={(e) => {
          e.target.style.background = 'white';
          e.target.style.color = '#667eea';
        }}
      >
        View Profile →
      </button>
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
                📚 Student Dashboard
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
          <StatCard icon="📬" number={requests.length} label="Total Requests" color="#667eea" />
          <StatCard icon="✅" number={requests.filter(r => r.status === 'accepted').length} label="Active Mentors" color="#10b981" />
          <StatCard icon="⏰" number={requests.filter(r => r.status === 'pending').length} label="Pending Requests" color="#f59e0b" />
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
          {['requests', 'alumni', 'profile'].map(tab => (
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
              {tab === 'requests' && '📬 My Requests'}
              {tab === 'alumni' && '👥 Browse Alumni'}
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
              <div style={{
                background: 'white',
                borderRadius: '16px',
                padding: '3rem 1rem',
                textAlign: 'center',
                boxShadow: '0 2px 8px rgba(0,0,0,0.05)'
              }}>
                <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🔍</div>
                <p style={{ color: '#999', marginBottom: '1.5rem', fontSize: '1.1rem' }}>
                  You haven't sent any mentorship requests yet.
                </p>
                <button 
                  onClick={() => setActiveTab('alumni')}
                  style={{
                    padding: '0.75rem 2rem',
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    fontWeight: '600',
                    cursor: 'pointer',
                    fontSize: '1rem'
                  }}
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

        {activeTab === 'alumni' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
              <h2 style={{ margin: 0, fontSize: '1.5rem', color: '#1a1a1a' }}>Featured Alumni</h2>
              <button 
                onClick={() => navigate('/alumni')}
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
                View All Alumni →
              </button>
            </div>
            {loading ? (
              <div style={{ textAlign: 'center', padding: '3rem 1rem' }}>
                <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>⏳</div>
                <p style={{ color: '#999', fontSize: '1.1rem' }}>Loading alumni...</p>
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.5rem' }}>
                {alumni.map(alum => (
                  <AlumniCard key={alum.id} alumni={alum} />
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
                  📚 {user?.role === 'student' ? 'Student' : user?.role === 'alumni' ? 'Alumni' : 'Admin'}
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
