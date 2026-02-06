import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export const Navbar = ({ user, onLogout, links = [] }) => {
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const getDashboardPath = () => {
    if (!user) return '/';
    const dashboardMap = {
      student: '/student-dashboard',
      alumni: '/alumni-dashboard',
      admin: '/admin-dashboard'
    };
    return dashboardMap[user.role] || '/';
  };

  const handleDashboardClick = () => {
    navigate(getDashboardPath());
  };

  return (
    <nav style={{
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      color: 'white',
      padding: '1rem 0',
      boxShadow: '0 4px 15px rgba(0,0,0,0.1)',
      position: 'sticky',
      top: 0,
      zIndex: 100
    }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
          <h2 
            onClick={() => navigate('/')}
            style={{ 
              margin: 0, 
              fontSize: '1.3rem', 
              color: 'white',
              cursor: 'pointer',
              transition: 'all 0.3s',
              opacity: 0.9,
              fontWeight: '700'
            }}
            onMouseEnter={(e) => {
              e.target.style.opacity = '1';
              e.target.style.transform = 'scale(1.05)';
            }}
            onMouseLeave={(e) => {
              e.target.style.opacity = '0.9';
              e.target.style.transform = 'scale(1)';
            }}
          >
            🎓 Alumni
          </h2>
          
          {user && (
            <button
              onClick={handleDashboardClick}
              style={{
                background: 'rgba(255, 255, 255, 0.15)',
                color: 'white',
                border: 'none',
                padding: '0.5rem 1rem',
                borderRadius: '8px',
                cursor: 'pointer',
                fontWeight: '600',
                transition: 'all 0.3s',
                fontSize: '0.9rem'
              }}
              onMouseEnter={(e) => {
                e.target.style.background = 'rgba(255, 255, 255, 0.25)';
                e.target.style.transform = 'translateY(-2px)';
              }}
              onMouseLeave={(e) => {
                e.target.style.background = 'rgba(255, 255, 255, 0.15)';
                e.target.style.transform = 'translateY(0)';
              }}
            >
              📊 Dashboard
            </button>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          {user && (
            <>
              <span style={{ opacity: 0.9, fontSize: '0.95rem', fontWeight: '500' }}>Hi, {user.name || user.email}</span>
              <div style={{
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                background: 'rgba(255, 255, 255, 0.2)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.2rem',
                fontWeight: '700'
              }}>
                {user.role?.[0].toUpperCase()}
              </div>
              <button 
                style={{ 
                  background: 'rgba(255, 255, 255, 0.15)', 
                  color: 'white', 
                  border: 'none',
                  padding: '0.5rem 1rem',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontWeight: '600',
                  transition: 'all 0.3s'
                }}
                onMouseEnter={(e) => {
                  e.target.style.background = 'rgba(255, 255, 255, 0.25)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.background = 'rgba(255, 255, 255, 0.15)';
                }}
                onClick={onLogout}
              >
                🚪 Logout
              </button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export const Footer = () => {
  return (
    <footer style={{
      background: 'var(--gray-900)',
      color: 'white',
      padding: 'var(--spacing-3xl) 0',
      marginTop: 'auto'
    }}>
      <div className="container">
        <div className="grid grid-3 mb-2xl">
          <div>
            <h4 style={{ color: 'white' }}>About</h4>
            <p style={{ color: 'var(--gray-400)' }}>Smart Alumni-Student Interaction Portal connecting mentors and mentees globally.</p>
          </div>
          <div>
            <h4 style={{ color: 'white' }}>Quick Links</h4>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
              <li><a href="#" style={{ color: 'var(--gray-400)' }}>Home</a></li>
              <li><a href="#" style={{ color: 'var(--gray-400)' }}>Browse Alumni</a></li>
              <li><a href="#" style={{ color: 'var(--gray-400)' }}>Dashboard</a></li>
            </ul>
          </div>
          <div>
            <h4 style={{ color: 'white' }}>Contact</h4>
            <p style={{ color: 'var(--gray-400)' }}>Email: contact@alumni.com</p>
            <p style={{ color: 'var(--gray-400)' }}>Phone: +1 (555) 123-4567</p>
          </div>
        </div>
        <hr style={{ borderColor: 'var(--gray-800)', margin: 'var(--spacing-xl) 0' }} />
        <div className="flex-between" style={{ fontSize: 'var(--text-sm)', color: 'var(--gray-400)' }}>
          <p style={{ margin: 0 }}>&copy; 2024 Alumni Portal. All rights reserved.</p>
          <div className="flex gap-lg">
            <a href="#" style={{ color: 'var(--gray-400)' }}>Privacy</a>
            <a href="#" style={{ color: 'var(--gray-400)' }}>Terms</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export const FormGroup = ({ label, error, required, children }) => {
  return (
    <div className="form-group">
      {label && (
        <label>
          {label}
          {required && <span style={{ color: 'var(--accent-danger)' }}>*</span>}
        </label>
      )}
      {children}
      {error && <div className="error-message">{error}</div>}
    </div>
  );
};

export const Modal = ({ 
  isOpen, 
  title, 
  children, 
  onClose,
  footer = null,
  size = 'md'
}) => {
  if (!isOpen) return null;

  const sizeStyles = {
    sm: { maxWidth: '400px' },
    md: { maxWidth: '600px' },
    lg: { maxWidth: '800px' }
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(0, 0, 0, 0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000
    }} onClick={onClose}>
      <div 
        style={{
          background: 'white',
          borderRadius: 'var(--radius-xl)',
          padding: 'var(--spacing-xl)',
          boxShadow: 'var(--shadow-xl)',
          ...sizeStyles[size],
          maxHeight: '90vh',
          overflow: 'auto'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex-between mb-lg">
          <h3 style={{ margin: 0 }}>{title}</h3>
          <button className="btn-ghost" onClick={onClose}>✕</button>
        </div>
        <div className="mb-lg">{children}</div>
        {footer && <div className="flex gap-md" style={{ justifyContent: 'flex-end' }}>{footer}</div>}
      </div>
    </div>
  );
};

export const Tabs = ({ tabs, defaultTab = 0 }) => {
  const [activeTab, setActiveTab] = React.useState(defaultTab);

  return (
    <div>
      <div style={{
        display: 'flex',
        borderBottom: '2px solid var(--gray-200)',
        marginBottom: 'var(--spacing-lg)',
        gap: 'var(--spacing-md)'
      }}>
        {tabs.map((tab, idx) => (
          <button
            key={idx}
            onClick={() => setActiveTab(idx)}
            style={{
              padding: 'var(--spacing-md) var(--spacing-lg)',
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              fontWeight: activeTab === idx ? 'bold' : 'normal',
              color: activeTab === idx ? 'var(--primary-600)' : 'var(--gray-600)',
              borderBottom: activeTab === idx ? '2px solid var(--primary-600)' : 'none',
              marginBottom: '-2px',
              transition: 'all var(--transition-base)'
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div>{tabs[activeTab].content}</div>
    </div>
  );
};
