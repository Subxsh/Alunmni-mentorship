import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { validateEmail } from '../utils/helpers';
import { Navbar, Footer } from '../components/shared';

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!validateEmail(formData.email)) {
      setError('Valid email is required');
      return;
    }

    if (!formData.password) {
      setError('Password is required');
      return;
    }

    setLoading(true);
    const result = await login(formData.email, formData.password);

    if (result.success) {
      const dashboardPath = {
        student: '/student/dashboard',
        alumni: '/alumni/dashboard',
        admin: '/admin/dashboard'
      }[result.user.role] || '/';
      navigate(dashboardPath);
    } else {
      setError(result.error);
    }

    setLoading(false);
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
      <Navbar user={null} onLogout={() => {}} />
      
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 'var(--spacing-lg)' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '3rem', width: '100%', maxWidth: '1000px', alignItems: 'center' }}>
          {/* Left Side - Welcome Section */}
          <div style={{ color: 'white', paddingRight: '2rem' }}>
            <div style={{ fontSize: '3.5rem', fontWeight: '800', marginBottom: '1rem', lineHeight: 1.2 }}>
              Welcome<br />Back! 👋
            </div>
            <p style={{ fontSize: '1.1rem', marginBottom: '2rem', opacity: 0.9, lineHeight: 1.6 }}>
              Connect with experienced mentors, accelerate your career growth, and be part of an amazing community.
            </p>
            
            {/* Features List */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                <span style={{ fontSize: '1.5rem' }}>🎯</span>
                <div>
                  <div style={{ fontWeight: '600' }}>Expert Mentorship</div>
                  <div style={{ fontSize: '0.9rem', opacity: 0.8 }}>Learn from industry leaders</div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                <span style={{ fontSize: '1.5rem' }}>🚀</span>
                <div>
                  <div style={{ fontWeight: '600' }}>Career Growth</div>
                  <div style={{ fontSize: '0.9rem', opacity: 0.8 }}>Advance your professional skills</div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                <span style={{ fontSize: '1.5rem' }}>🌐</span>
                <div>
                  <div style={{ fontWeight: '600' }}>Global Network</div>
                  <div style={{ fontSize: '0.9rem', opacity: 0.8 }}>Connect with people worldwide</div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Side - Login Form */}
          <div>
            {/* Form Card */}
            <div style={{
              background: 'white',
              borderRadius: '20px',
              padding: '2.5rem',
              boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
              backdropFilter: 'blur(10px)'
            }}>
              <h2 style={{ fontSize: '1.8rem', fontWeight: '700', marginBottom: '0.5rem', color: '#1a1a1a' }}>
                Sign In
              </h2>
              <p style={{ color: '#666', marginBottom: '2rem', fontSize: '0.95rem' }}>
                Enter your credentials to access your account
              </p>

              {/* Error Alert */}
              {error && (
                <div style={{
                  background: '#fee',
                  border: '2px solid #f66',
                  color: '#c00',
                  padding: '1rem',
                  borderRadius: '12px',
                  marginBottom: '1.5rem',
                  fontSize: '0.9rem',
                  fontWeight: '500'
                }}>
                  ⚠️ {error}
                </div>
              )}

              {/* Demo Credentials */}
              <div style={{
                background: 'linear-gradient(135deg, #667eea15 0%, #764ba215 100%)',
                border: '2px solid #667eea30',
                borderRadius: '12px',
                padding: '1.2rem',
                marginBottom: '2rem'
              }}>
                <div style={{ fontWeight: '700', color: '#667eea', marginBottom: '0.8rem', fontSize: '0.9rem' }}>
                  📝 DEMO CREDENTIALS
                </div>
                <div style={{ fontSize: '0.85rem', color: '#555', lineHeight: 1.8 }}>
                  <div>👤 <strong>Student:</strong> student1@alumni.com / student123</div>
                  <div>👨‍🎓 <strong>Alumni:</strong> alumni1@alumni.com / alumni123</div>
                  <div>👨‍💼 <strong>Admin:</strong> admin@alumni.com / admin123</div>
                </div>
              </div>

              <form onSubmit={handleSubmit}>
                {/* Email Input */}
                <div style={{ marginBottom: '1.5rem' }}>
                  <label style={{ display: 'block', fontWeight: '600', color: '#333', marginBottom: '0.5rem', fontSize: '0.95rem' }}>
                    📧 Email Address
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    style={{
                      width: '100%',
                      padding: '0.9rem 1rem',
                      border: '2px solid #e0e0e0',
                      borderRadius: '10px',
                      fontSize: '1rem',
                      transition: 'all 0.3s',
                      boxSizing: 'border-box'
                    }}
                    onFocus={(e) => {
                      e.target.style.borderColor = '#667eea';
                      e.target.style.boxShadow = '0 0 0 3px rgba(102, 126, 234, 0.1)';
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = '#e0e0e0';
                      e.target.style.boxShadow = 'none';
                    }}
                    required
                  />
                </div>

                {/* Password Input */}
                <div style={{ marginBottom: '2rem' }}>
                  <label style={{ display: 'block', fontWeight: '600', color: '#333', marginBottom: '0.5rem', fontSize: '0.95rem' }}>
                    🔑 Password
                  </label>
                  <input
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="••••••••"
                    style={{
                      width: '100%',
                      padding: '0.9rem 1rem',
                      border: '2px solid #e0e0e0',
                      borderRadius: '10px',
                      fontSize: '1rem',
                      transition: 'all 0.3s',
                      boxSizing: 'border-box'
                    }}
                    onFocus={(e) => {
                      e.target.style.borderColor = '#667eea';
                      e.target.style.boxShadow = '0 0 0 3px rgba(102, 126, 234, 0.1)';
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = '#e0e0e0';
                      e.target.style.boxShadow = 'none';
                    }}
                    required
                  />
                </div>

                {/* Sign In Button */}
                <button
                  type="submit"
                  disabled={loading}
                  style={{
                    width: '100%',
                    padding: '1rem',
                    background: loading ? '#ccc' : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    color: 'white',
                    border: 'none',
                    borderRadius: '10px',
                    fontSize: '1rem',
                    fontWeight: '700',
                    cursor: loading ? 'not-allowed' : 'pointer',
                    transition: 'all 0.3s',
                    boxShadow: '0 10px 30px rgba(102, 126, 234, 0.3)',
                    transform: loading ? 'scale(0.98)' : 'scale(1)'
                  }}
                  onMouseEnter={(e) => {
                    if (!loading) {
                      e.target.style.transform = 'translateY(-2px)';
                      e.target.style.boxShadow = '0 15px 40px rgba(102, 126, 234, 0.4)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!loading) {
                      e.target.style.transform = 'translateY(0)';
                      e.target.style.boxShadow = '0 10px 30px rgba(102, 126, 234, 0.3)';
                    }
                  }}
                >
                  {loading ? '⏳ Signing In...' : '🔐 Sign In'}
                </button>
              </form>

              {/* Register Link */}
              <div style={{ marginTop: '2rem', borderTop: '1px solid #e0e0e0', paddingTop: '1.5rem', textAlign: 'center' }}>
                <p style={{ color: '#666', fontSize: '0.95rem' }}>
                  Don't have an account?{' '}
                  <a 
                    href="/register" 
                    style={{ 
                      color: '#667eea', 
                      fontWeight: '700',
                      textDecoration: 'none',
                      cursor: 'pointer',
                      transition: 'all 0.3s'
                    }}
                    onMouseEnter={(e) => e.target.style.textDecoration = 'underline'}
                    onMouseLeave={(e) => e.target.style.textDecoration = 'none'}
                  >
                    Create an account
                  </a>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
