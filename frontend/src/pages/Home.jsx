import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { PageWrapper, Header, Section, Card, EmptyState } from '../components/common';
import { Footer, Navbar } from '../components/shared';
import { alumniAPI } from '../api/apiService';

export default function Home() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [featuredAlumni, setFeaturedAlumni] = useState([]);
  const [loading, setLoading] = useState(true);
  const [liveStats, setLiveStats] = useState({
    totalAlumni: 2500,
    activeStudents: 1200,
    sessionsCompleted: 5000,
    satisfactionRate: 98
  });

  useEffect(() => {
    fetchFeaturedAlumni();
  }, []);

  const fetchFeaturedAlumni = async () => {
    try {
      const res = await alumniAPI.getAlumni({ limit: 3 });
      setFeaturedAlumni(res.data.data || []);
    } catch (err) {
      console.error('Error fetching alumni:', err);
    } finally {
      setLoading(false);
    }
  };

  const features = [
    {
      icon: '🔍',
      title: 'Find Mentors',
      description: 'Browse through our extensive network of experienced alumni mentors across various industries.'
    },
    {
      icon: '💬',
      title: 'Connect & Learn',
      description: 'Send mentorship requests and establish meaningful connections with industry leaders.'
    },
    {
      icon: '📅',
      title: 'Schedule Sessions',
      description: 'Book one-on-one sessions via video calls, audio, or in-person meetings.'
    },
    {
      icon: '📚',
      title: 'Share Resources',
      description: 'Exchange valuable resources, documents, and materials to enhance learning.'
    },
    {
      icon: '⭐',
      title: 'Feedback & Growth',
      description: 'Receive constructive feedback and track your professional development journey.'
    },
    {
      icon: '🌐',
      title: 'Global Community',
      description: 'Join a thriving community of students and alumni from around the world.'
    }
  ];

  const stats = [
    { number: '2,500+', label: 'Active Alumni' },
    { number: '1,200+', label: 'Students' },
    { number: '5,000+', label: 'Sessions Completed' },
    { number: '98%', label: 'Satisfaction Rate' }
  ];

  const navLinks = [
    { label: 'Features', href: '#features' },
    { label: 'About', href: '#about' },
    { label: 'Contact', href: '#contact' }
  ];

  return (
    <>
      <Navbar user={user} onLogout={() => navigate('/logout')} links={navLinks} />
      
      {/* Hero Section */}
      <section style={{
        background: 'linear-gradient(135deg, var(--primary-600) 0%, var(--secondary-600) 100%)',
        color: 'white',
        padding: 'var(--spacing-3xl) 0',
        marginBottom: 'var(--spacing-3xl)',
        position: 'relative',
        overflow: 'hidden'
      }}>
        <div style={{
          position: 'absolute',
          top: '-50%',
          right: '-10%',
          width: '400px',
          height: '400px',
          borderRadius: '50%',
          background: 'rgba(255, 255, 255, 0.1)',
          pointerEvents: 'none'
        }}></div>
        
        <PageWrapper className="flex-between">
          <div style={{ flex: 1, maxWidth: '600px', zIndex: 1 }}>
            <h1 style={{ color: 'white', marginBottom: 'var(--spacing-lg)' }}>
              Connect. Learn. Grow.
            </h1>
            <p style={{ color: 'rgba(255, 255, 255, 0.9)', fontSize: 'var(--text-lg)', marginBottom: 'var(--spacing-xl)' }}>
              Bridge the gap between students and alumni. Get guidance from industry experts, share experiences, and build meaningful professional relationships.
            </p>
            
            <div className="flex gap-md">
              {!user ? (
                <>
                  <button 
                    className="btn btn-primary btn-lg"
                    onClick={() => navigate('/register')}
                  >
                    Get Started
                  </button>
                  <button 
                    className="btn btn-outline btn-lg"
                    style={{ borderColor: 'white', color: 'white' }}
                    onClick={() => navigate('/login')}
                  >
                    Sign In
                  </button>
                </>
              ) : (
                <button 
                  className="btn btn-primary btn-lg"
                  onClick={() => navigate('/student-dashboard')}
                >
                  Go to Dashboard
                </button>
              )}
            </div>

            <div className="grid grid-2 gap-lg mt-3xl">
              {stats.map((stat, idx) => (
                <div key={idx}>
                  <h3 style={{ color: 'white', marginBottom: 0 }}>{stat.number}</h3>
                  <p style={{ color: 'rgba(255, 255, 255, 0.8)', marginBottom: 0 }}>{stat.label}</p>
                </div>
              ))}
            </div>
          </div>

          <div style={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '120px',
            opacity: 0.2
          }}>
            🎓
          </div>
        </PageWrapper>
      </section>

      <PageWrapper>
        {/* Live Dashboard Section */}
        <Section title="📊 Live Dashboard" className="mb-3xl">
          <div className="grid grid-4 gap-lg" style={{ marginBottom: 'var(--spacing-2xl)' }}>
            <Card style={{
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              color: 'white',
              textAlign: 'center',
              padding: 'var(--spacing-2xl)'
            }}>
              <div style={{ fontSize: '2.5rem', marginBottom: 'var(--spacing-md)' }}>👥</div>
              <div style={{ fontSize: '2rem', fontWeight: '700', marginBottom: '0.5rem' }}>{liveStats.totalAlumni}+</div>
              <p style={{ margin: 0, opacity: 0.95 }}>Active Alumni</p>
            </Card>

            <Card style={{
              background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
              color: 'white',
              textAlign: 'center',
              padding: 'var(--spacing-2xl)'
            }}>
              <div style={{ fontSize: '2.5rem', marginBottom: 'var(--spacing-md)' }}>🎓</div>
              <div style={{ fontSize: '2rem', fontWeight: '700', marginBottom: '0.5rem' }}>{liveStats.activeStudents}+</div>
              <p style={{ margin: 0, opacity: 0.95 }}>Active Students</p>
            </Card>

            <Card style={{
              background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
              color: 'white',
              textAlign: 'center',
              padding: 'var(--spacing-2xl)'
            }}>
              <div style={{ fontSize: '2.5rem', marginBottom: 'var(--spacing-md)' }}>📅</div>
              <div style={{ fontSize: '2rem', fontWeight: '700', marginBottom: '0.5rem' }}>{liveStats.sessionsCompleted}+</div>
              <p style={{ margin: 0, opacity: 0.95 }}>Sessions Completed</p>
            </Card>

            <Card style={{
              background: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
              color: 'white',
              textAlign: 'center',
              padding: 'var(--spacing-2xl)'
            }}>
              <div style={{ fontSize: '2.5rem', marginBottom: 'var(--spacing-md)' }}>⭐</div>
              <div style={{ fontSize: '2rem', fontWeight: '700', marginBottom: '0.5rem' }}>{liveStats.satisfactionRate}%</div>
              <p style={{ margin: 0, opacity: 0.95 }}>User Satisfaction</p>
            </Card>
          </div>
        </Section>

        {/* Featured Alumni Section */}
        {/* <Section title="🌟 Featured Alumni Mentors" className="mb-3xl">
          {loading ? (
            <div className="spinner"></div>
          ) : featuredAlumni.length === 0 ? (
            <div className="alert alert-info">Loading featured alumni...</div>
          ) : (
            <>
              <div className="grid grid-3 gap-lg" style={{ marginBottom: 'var(--spacing-2xl)' }}>
                {featuredAlumni.map((alum) => (
                  <Card key={alum.id} style={{
                    background: 'white',
                    borderRadius: '16px',
                    padding: '1.5rem',
                    boxShadow: '0 4px 15px rgba(0,0,0,0.08)',
                    border: '1px solid #e5e7eb',
                    transition: 'all 0.3s ease',
                    textAlign: 'center',
                    cursor: 'pointer'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-8px)';
                    e.currentTarget.style.boxShadow = '0 12px 30px rgba(0,0,0,0.15)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = '0 4px 15px rgba(0,0,0,0.08)';
                  }}>
                    <div style={{ fontSize: '3rem', marginBottom: 'var(--spacing-md)' }}>👤</div>
                    <h3 style={{ marginBottom: 'var(--spacing-xs)', fontSize: '1.1rem' }}>{alum.name}</h3>
                    <p style={{ color: 'var(--gray)', fontSize: 'var(--font-size-sm)', marginBottom: 'var(--spacing-md)' }}>
                      {alum.Profile?.company || 'Company Not Listed'}
                    </p>
                    <div style={{ borderTop: '1px solid var(--border)', paddingTop: 'var(--spacing-md)', marginBottom: 'var(--spacing-md)' }}>
                      <p style={{ marginBottom: 'var(--spacing-xs)', fontSize: 'var(--font-size-sm)', color: '#666' }}>
                        <strong>Expertise:</strong> {alum.AlumniProfile?.specialization || 'N/A'}
                      </p>
                      <p style={{ marginBottom: 'var(--spacing-xs)', fontSize: 'var(--font-size-sm)', color: '#666' }}>
                        <strong>Industry:</strong> {alum.AlumniProfile?.industry || 'N/A'}
                      </p>
                      <p style={{ fontSize: 'var(--font-size-sm)', color: '#666' }}>
                        <strong>Experience:</strong> {alum.AlumniProfile?.experience_years || 0} years
                      </p>
                    </div>
                    <button
                      onClick={() => navigate('/alumni')}
                      style={{
                        width: '100%',
                        padding: '0.75rem 1rem',
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        color: 'white',
                        border: 'none',
                        borderRadius: '8px',
                        fontWeight: '600',
                        cursor: 'pointer',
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
                      Connect
                    </button>
                  </Card>
                ))}
              </div>
              <div style={{ textAlign: 'center' }}>
                <button 
                  className="btn btn-primary btn-lg"
                  onClick={() => navigate('/alumni')}
                  style={{ background: 'linear-gradient(135deg, var(--primary-600) 0%, var(--secondary-600) 100%)' }}
                >
                  Browse All Alumni & Filters
                </button>
              </div>
            </>
          )}
        </Section> */}
        {/* Features Section */}
        <Section id="features" title="Why Join Our Community?" className="mb-3xl">
          <div className="grid grid-3">
            {features.map((feature, idx) => (
              <Card key={idx} className="text-center" style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '3rem', marginBottom: 'var(--spacing-md)' }}>
                  {feature.icon}
                </div>
                <h4 style={{ marginBottom: 'var(--spacing-sm)' }}>{feature.title}</h4>
                <p style={{ marginBottom: 0, fontSize: 'var(--text-sm)' }}>
                  {feature.description}
                </p>
              </Card>
            ))}
          </div>
        </Section>

        {/* How It Works Section */}
        <Section id="about" title="How It Works" className="mb-3xl">
          <div className="grid grid-2 gap-2xl">
            <Card title="For Students" className="border-l-4" style={{ borderLeftColor: 'var(--primary-600)' }}>
              <ol style={{ margin: 0, paddingLeft: 'var(--spacing-lg)', color: 'var(--gray-600)' }}>
                <li className="mb-md">Create your profile and showcase your goals</li>
                <li className="mb-md">Browse and discover experienced alumni mentors</li>
                <li className="mb-md">Send personalized mentorship requests</li>
                <li className="mb-md">Schedule and attend mentoring sessions</li>
                <li>Grow and provide feedback on your journey</li>
              </ol>
            </Card>

            <Card title="For Alumni" className="border-l-4" style={{ borderLeftColor: 'var(--secondary-600)' }}>
              <ol style={{ margin: 0, paddingLeft: 'var(--spacing-lg)', color: 'var(--gray-600)' }}>
                <li className="mb-md">Complete your alumni profile with expertise</li>
                <li className="mb-md">Receive mentorship requests from students</li>
                <li className="mb-md">Review and accept suitable mentees</li>
                <li className="mb-md">Conduct engaging mentoring sessions</li>
                <li>Make a lasting impact on the next generation</li>
              </ol>
            </Card>
          </div>
        </Section>

        {/* CTA Section */}
        <Section className="mb-3xl">
          <Card style={{
            background: 'linear-gradient(135deg, var(--primary-600) 0%, var(--secondary-600) 100%)',
            color: 'white',
            textAlign: 'center',
            padding: 'var(--spacing-3xl)'
          }}>
            <h2 style={{ color: 'white', marginBottom: 'var(--spacing-lg)' }}>
              Ready to Transform Your Career?
            </h2>
            <p style={{ color: 'rgba(255, 255, 255, 0.9)', marginBottom: 'var(--spacing-xl)', fontSize: 'var(--text-lg)' }}>
              Join thousands of students and alumni already making meaningful connections.
            </p>
            {!user && (
              <button 
                className="btn btn-primary btn-lg"
                style={{ background: 'white', color: 'var(--primary-600)' }}
                onClick={() => navigate('/register')}
              >
                Get Started Today
              </button>
            )}
          </Card>
        </Section>
      </PageWrapper>

      <Footer />
    </>
  );
}
