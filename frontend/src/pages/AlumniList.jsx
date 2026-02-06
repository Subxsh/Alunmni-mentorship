import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { alumniAPI } from '../api/apiService';
import { Navbar, Footer } from '../components/shared';
import '../styles/global.css';

export default function AlumniList() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [alumni, setAlumni] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalAlumni, setTotalAlumni] = useState(0);
  const [filters, setFilters] = useState({
    search: '',
    specialization: '',
    industry: ''
  });
  const [page, setPage] = useState(1);
  const [liveStats, setLiveStats] = useState({
    totalAlumni: 2500,
    activeStudents: 1200,
    pendingMentorships: 156
  });

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  useEffect(() => {
    fetchAlumni();
  }, [filters, page]);

  const fetchAlumni = async () => {
    try {
      setLoading(true);
      const res = await alumniAPI.getAlumni({
        page,
        limit: 12,
        search: filters.search,
        specialization: filters.specialization,
        industry: filters.industry
      });
      setAlumni(res.data.data || []);
      setTotalAlumni(res.data.total || res.data.data?.length || 0);
    } catch (err) {
      console.error('Error fetching alumni:', err);
      setAlumni([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar user={user} onLogout={handleLogout} links={[
        { label: 'Home', href: '/' },
        { label: 'Dashboard', href: user?.role === 'alumni' ? '/alumni-dashboard' : user?.role === 'admin' ? '/admin-dashboard' : '/student-dashboard' }
      ]} />
      
      <div>
      <header style={{ background: 'white', boxShadow: 'var(--shadow)', padding: 'var(--spacing-lg)', marginBottom: 'var(--spacing-2xl)' }}>
        <div className="container">
          <Link to="/" style={{ marginBottom: 'var(--spacing-md)', display: 'inline-block', color: '#667eea', fontWeight: 600 }}>← Back to Home</Link>
          <h1 style={{ marginBottom: 'var(--spacing-md)' }}>Find Alumni Mentors</h1>
          
          {/* Live Stats in Header */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: 'var(--spacing-lg)',
            marginTop: 'var(--spacing-lg)'
          }}>
            <div style={{
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              color: 'white',
              padding: 'var(--spacing-lg)',
              borderRadius: '12px',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>📊</div>
              <div style={{ fontSize: '1.5rem', fontWeight: '700', marginBottom: '0.25rem' }}>{totalAlumni || liveStats.totalAlumni}</div>
              <p style={{ margin: 0, fontSize: '0.9rem', opacity: 0.9 }}>Total Alumni</p>
            </div>
            <div style={{
              background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
              color: 'white',
              padding: 'var(--spacing-lg)',
              borderRadius: '12px',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>🎓</div>
              <div style={{ fontSize: '1.5rem', fontWeight: '700', marginBottom: '0.25rem' }}>{liveStats.activeStudents}</div>
              <p style={{ margin: 0, fontSize: '0.9rem', opacity: 0.9 }}>Active Students</p>
            </div>
            <div style={{
              background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
              color: 'white',
              padding: 'var(--spacing-lg)',
              borderRadius: '12px',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>⏳</div>
              <div style={{ fontSize: '1.5rem', fontWeight: '700', marginBottom: '0.25rem' }}>{liveStats.pendingMentorships}</div>
              <p style={{ margin: 0, fontSize: '0.9rem', opacity: 0.9 }}>Pending Mentorships</p>
            </div>
          </div>
        </div>
      </header>

      <main className="container" style={{ padding: 'var(--spacing-2xl) var(--spacing-md)' }}>
        {/* Filters */}
        <div className="card" style={{ 
          marginBottom: 'var(--spacing-2xl)',
          background: 'linear-gradient(135deg, rgba(102, 126, 234, 0.05) 0%, rgba(118, 75, 162, 0.05) 100%)',
          border: '2px solid #667eea20',
          borderRadius: '16px'
        }}>
          <h2 style={{ marginBottom: 'var(--spacing-lg)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ fontSize: '1.5rem' }}>🔍</span>
            Filter Alumni
          </h2>
          <div className="grid-3">
            <div className="form-group">
              <label style={{ fontWeight: 600, marginBottom: '0.5rem', display: 'block', color: '#333' }}>Search Name or Email</label>
              <input
                type="text"
                placeholder="e.g., John, jane@example.com"
                value={filters.search}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: '2px solid #e5e7eb',
                  borderRadius: '8px',
                  fontSize: '0.95rem',
                  transition: 'all 0.3s'
                }}
                onFocus={(e) => e.target.style.borderColor = '#667eea'}
                onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                onChange={(e) => {
                  setFilters({ ...filters, search: e.target.value });
                  setPage(1);
                }}
              />
            </div>
            <div className="form-group">
              <label style={{ fontWeight: 600, marginBottom: '0.5rem', display: 'block', color: '#333' }}>Specialization</label>
              <input
                type="text"
                placeholder="e.g., Web Development, Data Science"
                value={filters.specialization}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: '2px solid #e5e7eb',
                  borderRadius: '8px',
                  fontSize: '0.95rem',
                  transition: 'all 0.3s'
                }}
                onFocus={(e) => e.target.style.borderColor = '#667eea'}
                onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                onChange={(e) => {
                  setFilters({ ...filters, specialization: e.target.value });
                  setPage(1);
                }}
              />
            </div>
            <div className="form-group">
              <label style={{ fontWeight: 600, marginBottom: '0.5rem', display: 'block', color: '#333' }}>Industry</label>
              <input
                type="text"
                placeholder="e.g., Technology, Finance, Healthcare"
                value={filters.industry}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: '2px solid #e5e7eb',
                  borderRadius: '8px',
                  fontSize: '0.95rem',
                  transition: 'all 0.3s'
                }}
                onFocus={(e) => e.target.style.borderColor = '#667eea'}
                onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                onChange={(e) => {
                  setFilters({ ...filters, industry: e.target.value });
                  setPage(1);
                }}
              />
            </div>
          </div>
          {(filters.search || filters.specialization || filters.industry) && (
            <button
              onClick={() => {
                setFilters({ search: '', specialization: '', industry: '' });
                setPage(1);
              }}
              style={{
                marginTop: 'var(--spacing-lg)',
                padding: '0.5rem 1rem',
                background: '#f5576c',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontWeight: 600,
                transition: 'all 0.3s'
              }}
              onMouseEnter={(e) => {
                e.target.style.opacity = '0.9';
                e.target.style.transform = 'translateY(-2px)';
              }}
              onMouseLeave={(e) => {
                e.target.style.opacity = '1';
                e.target.style.transform = 'translateY(0)';
              }}
            >
              Clear Filters
            </button>
          )}
        </div>

        {/* Alumni Grid */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: 'var(--spacing-3xl)' }}>
            <div className="spinner" style={{ margin: '0 auto' }}></div>
            <p style={{ marginTop: 'var(--spacing-lg)', color: '#666' }}>Loading alumni...</p>
          </div>
        ) : alumni.length === 0 ? (
          <div className="card" style={{
            background: 'linear-gradient(135deg, #fef3c7 0%, #fbbf24 100%)',
            color: '#92400e',
            padding: 'var(--spacing-2xl)',
            textAlign: 'center',
            borderRadius: '12px',
            border: '2px solid #f59e0b'
          }}>
            <div style={{ fontSize: '3rem', marginBottom: 'var(--spacing-md)' }}>🔎</div>
            <h3 style={{ color: '#92400e', marginBottom: 'var(--spacing-sm)' }}>No alumni found</h3>
            <p style={{ color: '#b45309', marginBottom: 0 }}>Try adjusting your filters or search criteria to find more mentors.</p>
          </div>
        ) : (
          <>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 'var(--spacing-lg)',
              padding: '1rem',
              background: 'rgba(102, 126, 234, 0.05)',
              borderRadius: '8px',
              borderLeft: '4px solid #667eea'
            }}>
              <p style={{ margin: 0, color: '#666', fontWeight: 600 }}>
                Showing {alumni.length} of {totalAlumni} alumni mentors
              </p>
            </div>
            <div className="grid-3">
              {alumni.map((alum) => (
                <div key={alum.id} className="card" style={{
                  background: 'white',
                  borderRadius: '16px',
                  padding: '1.5rem',
                  boxShadow: '0 4px 15px rgba(0,0,0,0.08)',
                  border: '1px solid #e5e7eb',
                  transition: 'all 0.3s ease',
                  cursor: 'pointer'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-8px)';
                  e.currentTarget.style.boxShadow = '0 12px 30px rgba(102, 126, 234, 0.2)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 4px 15px rgba(0,0,0,0.08)';
                }}>
                  <div style={{ marginBottom: 'var(--spacing-lg)' }}>
                    <div style={{ fontSize: '3rem', marginBottom: 'var(--spacing-sm)' }}>👤</div>
                    <h3 style={{ marginBottom: 'var(--spacing-xs)', fontSize: '1.1rem' }}>{alum.name}</h3>
                    <p style={{ color: 'var(--gray)', fontSize: 'var(--font-size-sm)', margin: 0 }}>
                      {alum.Profile?.company || 'Company Not Listed'}
                    </p>
                  </div>

                  <div style={{ marginBottom: 'var(--spacing-md)', borderTop: '1px solid var(--border)', paddingTop: 'var(--spacing-md)' }}>
                    <p style={{ marginBottom: 'var(--spacing-sm)', fontSize: 'var(--font-size-sm)', color: '#333' }}>
                      <strong>Specialization:</strong> {alum.AlumniProfile?.specialization || 'N/A'}
                    </p>
                    <p style={{ marginBottom: 'var(--spacing-sm)', fontSize: 'var(--font-size-sm)', color: '#333' }}>
                      <strong>Industry:</strong> {alum.AlumniProfile?.industry || 'N/A'}
                    </p>
                    <p style={{ fontSize: 'var(--font-size-sm)', color: '#333' }}>
                      <strong>Experience:</strong> {alum.AlumniProfile?.experience_years || 0} years
                    </p>
                  </div>

                  <Link
                    to={`/alumni/${alum.id}`}
                    className="btn btn-primary"
                    style={{ 
                      width: '100%', 
                      justifyContent: 'center',
                      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                      display: 'block',
                      textDecoration: 'none',
                      padding: '0.75rem 1rem',
                      borderRadius: '8px',
                      color: 'white',
                      fontWeight: '600',
                      border: 'none',
                      cursor: 'pointer',
                      transition: 'all 0.3s'
                    }}
                  >
                    View Profile
                  </Link>
                </div>
              ))}
            </div>

            {/* Pagination */}
            <div style={{ display: 'flex', justifyContent: 'center', gap: 'var(--spacing-md)', marginTop: 'var(--spacing-3xl)', alignItems: 'center' }}>
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                style={{
                  padding: '0.75rem 1.5rem',
                  background: page === 1 ? '#e5e7eb' : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  color: page === 1 ? '#999' : 'white',
                  border: 'none',
                  borderRadius: '8px',
                  fontWeight: '600',
                  cursor: page === 1 ? 'not-allowed' : 'pointer',
                  transition: 'all 0.3s'
                }}
                onMouseEnter={(e) => {
                  if (page !== 1) {
                    e.target.style.transform = 'translateY(-2px)';
                    e.target.style.boxShadow = '0 8px 20px rgba(102, 126, 234, 0.3)';
                  }
                }}
                onMouseLeave={(e) => {
                  e.target.style.transform = 'translateY(0)';
                  e.target.style.boxShadow = 'none';
                }}
              >
                ← Previous
              </button>
              <span style={{ color: '#666', fontWeight: 600, minWidth: '100px', textAlign: 'center' }}>Page {page}</span>
              <button
                onClick={() => setPage(p => p + 1)}
                disabled={alumni.length < 12}
                style={{
                  padding: '0.75rem 1.5rem',
                  background: alumni.length < 12 ? '#e5e7eb' : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  color: alumni.length < 12 ? '#999' : 'white',
                  border: 'none',
                  borderRadius: '8px',
                  fontWeight: '600',
                  cursor: alumni.length < 12 ? 'not-allowed' : 'pointer',
                  transition: 'all 0.3s'
                }}
                onMouseEnter={(e) => {
                  if (alumni.length >= 12) {
                    e.target.style.transform = 'translateY(-2px)';
                    e.target.style.boxShadow = '0 8px 20px rgba(102, 126, 234, 0.3)';
                  }
                }}
                onMouseLeave={(e) => {
                  e.target.style.transform = 'translateY(0)';
                  e.target.style.boxShadow = 'none';
                }}
              >
                Next →
              </button>
            </div>

            </>
          )}
      </main>
      </div>

      <Footer />
    </>
  );
}