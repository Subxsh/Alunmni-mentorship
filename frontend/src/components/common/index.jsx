import React from 'react';

export const Header = ({ title, subtitle, children }) => {
  return (
    <div className="flex-between mb-xl">
      <div>
        <h1>{title}</h1>
        {subtitle && <p style={{ marginBottom: 0, color: 'var(--gray-500)' }}>{subtitle}</p>}
      </div>
      {children}
    </div>
  );
};

export const PageWrapper = ({ children, className = '' }) => {
  return (
    <div className={`container mt-xl mb-xl ${className}`}>
      {children}
    </div>
  );
};

export const Section = ({ title, children, className = '' }) => {
  return (
    <div className={`mb-xl ${className}`}>
      {title && <h2 className="mb-lg">{title}</h2>}
      {children}
    </div>
  );
};

export const Card = ({ 
  title, 
  subtitle,
  children, 
  footer,
  variant = 'default',
  className = '',
  onClick
}) => {
  const variantClass = variant !== 'default' ? `card-${variant}` : '';
  
  return (
    <div className={`card ${variantClass} ${className}`} onClick={onClick} style={{ cursor: onClick ? 'pointer' : 'auto' }}>
      {(title || subtitle) && (
        <div className="card-header">
          {title && <h3 className="card-title">{title}</h3>}
          {subtitle && <p className="card-subtitle">{subtitle}</p>}
        </div>
      )}
      <div className="card-body">
        {children}
      </div>
      {footer && (
        <div className="card-footer">
          {footer}
        </div>
      )}
    </div>
  );
};

export const Badge = ({ children, variant = 'primary' }) => {
  return <span className={`badge badge-${variant}`}>{children}</span>;
};

export const Alert = ({ 
  title, 
  message, 
  variant = 'info', 
  icon = null,
  dismissible = false,
  onDismiss
}) => {
  return (
    <div className={`alert alert-${variant}`}>
      {icon && <div className="alert-icon">{icon}</div>}
      <div className="alert-content">
        {title && <div className="alert-title">{title}</div>}
        {message && <div className="alert-message">{message}</div>}
      </div>
      {dismissible && (
        <button className="btn-ghost" onClick={onDismiss} style={{ marginLeft: 'auto' }}>
          ✕
        </button>
      )}
    </div>
  );
};

export const LoadingSpinner = ({ size = 'md', text = null }) => {
  const sizeClass = size === 'sm' ? 'spinner-sm' : size === 'lg' ? 'spinner-lg' : '';
  return (
    <div className="flex-center flex-col gap-md">
      <div className={`spinner ${sizeClass}`}></div>
      {text && <p style={{ marginBottom: 0 }}>{text}</p>}
    </div>
  );
};

export const EmptyState = ({ 
  icon = '📭', 
  title = 'No data found', 
  message = 'There is nothing to display right now.',
  action = null 
}) => {
  return (
    <div className="flex-center flex-col p-xl mt-3xl mb-3xl">
      <div style={{ fontSize: '4rem', marginBottom: 'var(--spacing-md)' }}>{icon}</div>
      <h3 style={{ marginBottom: 'var(--spacing-sm)' }}>{title}</h3>
      <p style={{ marginBottom: 'var(--spacing-lg)', maxWidth: '400px', textAlign: 'center' }}>
        {message}
      </p>
      {action && <div>{action}</div>}
    </div>
  );
};
