import { useState } from 'react';
import axiosInstance from '../api/axiosConfig';
import { useAuth } from '../context/AuthContext';

export default function MentorshipRequestButton({ alumniId, alumniName, disabled, status }) {
  const { user } = useAuth();
  const [requestStatus, setRequestStatus] = useState('idle'); // idle | loading | sent | error
  const [error, setError] = useState('');

  const handleRequest = async () => {
    setRequestStatus('loading');
    setError('');
    const token = localStorage.getItem('token');
    console.log('JWT token:', token); // Debug log
    try {
      await axiosInstance.post('/mentorship/request', {
        alumni_id: alumniId,
        message: 'I would like mentorship'
      });
      setRequestStatus('sent');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send request');
      setRequestStatus('error');
    }
  };


  if (disabled || status === 'pending' || status === 'accepted' || requestStatus === 'sent') {
    let label = 'Requested';
    if (status === 'accepted') label = 'Mentorship Active';
    if (status === 'pending') label = 'Request Pending';
    if (requestStatus === 'sent') label = 'Requested';
    return <button className="alumni-card-btn" disabled>{label}</button>;
  }

  return (
    <>
      <button
        className="alumni-card-btn"
        type="button"
        onClick={handleRequest}
        disabled={requestStatus === 'loading'}
      >
        {requestStatus === 'loading' ? 'Requesting...' : `Request Mentorship`}
      </button>
      {error && <div className="alumni-request-error">{error}</div>}
    </>
  );
}