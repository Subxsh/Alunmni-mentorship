/**
 * Common utilities for the application
 */

export const formatDate = (date) => {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
};

export const formatTime = (date) => {
  return new Date(date).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit'
  });
};

export const formatDateTime = (date) => {
  return `${formatDate(date)} at ${formatTime(date)}`;
};

export const validateEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
};

export const validatePassword = (password) => {
  return password && password.length >= 6;
};

export const getRoleColor = (role) => {
  const colors = {
    student: '#3b82f6',
    alumni: '#10b981',
    admin: '#f59e0b'
  };
  return colors[role] || '#6b7280';
};

export const getRoleLabel = (role) => {
  const labels = {
    student: 'Student',
    alumni: 'Alumni',
    admin: 'Administrator'
  };
  return labels[role] || role;
};

export const getStatusColor = (status) => {
  const colors = {
    pending: '#f59e0b',
    accepted: '#10b981',
    rejected: '#ef4444',
    completed: '#6366f1',
    scheduled: '#3b82f6',
    cancelled: '#9ca3af'
  };
  return colors[status] || '#6b7280';
};

export const getStatusLabel = (status) => {
  const labels = {
    pending: 'Pending',
    accepted: 'Accepted',
    rejected: 'Rejected',
    completed: 'Completed',
    scheduled: 'Scheduled',
    cancelled: 'Cancelled'
  };
  return labels[status] || status;
};

export const calculateAverageRating = (feedbacks) => {
  if (!feedbacks || feedbacks.length === 0) return 0;
  const sum = feedbacks.reduce((acc, f) => acc + f.rating, 0);
  return (sum / feedbacks.length).toFixed(1);
};

export const getInitials = (name) => {
  return name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase();
};

export const truncateText = (text, length = 100) => {
  if (!text) return '';
  return text.length > length ? `${text.substring(0, length)}...` : text;
};
