import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../components/layout/DashboardLayout';
import DashboardCard from '../components/layout/DashboardCard';
import ProfileCard from '../components/layout/ProfileCard';
import { mentorshipAPI } from '../api/apiService';
import { useAuth } from '../context/AuthContext';

export default function AlumniMentorshipRequests() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [requests, setRequests] = useState([]);
  const [filter, setFilter] = useState('pending');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [processingId, setProcessingId] = useState(null);

  useEffect(() => {
    if (!user || user.role !== 'alumni') {
      navigate('/login');
      return;
    }

    fetchRequests();
  }, [navigate, user, filter]);

  const fetchRequests = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await mentorshipAPI.getRequests({ status: filter });
      setRequests(response.data.requests || []);
    } catch (err) {
      setError('Failed to load mentorship requests');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAccept = async (requestId) => {
    try {
      setProcessingId(requestId);
      await mentorshipAPI.acceptRequest(requestId);
      
      // Refresh requests
      await fetchRequests();
      alert('Mentorship request accepted! You can now chat with the student.');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to accept request');
    } finally {
      setProcessingId(null);
    }
  };

  const handleDecline = async (requestId) => {
    const reason = prompt('Please provide a reason for declining (optional):');
    
    try {
      setProcessingId(requestId);
      await mentorshipAPI.rejectRequest(requestId, { rejection_reason: reason || 'Declined' });
      
      // Refresh requests
      await fetchRequests();
      alert('Mentorship request declined.');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to decline request');
    } finally {
      setProcessingId(null);
    }
  };

  const handleCancelAccepted = async (requestId) => {
    const reason = prompt('Please provide a reason for cancelling this mentorship (optional):');

    try {
      setProcessingId(requestId);
      await mentorshipAPI.rejectRequest(requestId, {
        rejection_reason: reason || 'Cancelled after acceptance by alumni'
      });

      await fetchRequests();
      alert('Mentorship cancelled successfully. Chat access is now revoked.');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to cancel mentorship');
    } finally {
      setProcessingId(null);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const pendingCount = requests.filter((r) => r.status === 'pending').length;
  const acceptedCount = requests.filter((r) => r.status === 'accepted').length;

  return (
    <DashboardLayout title="Mentorship Requests" user={user} onLogout={handleLogout}>
      <section className="layout-card-grid" style={{ marginBottom: '1.5rem' }}>
        <DashboardCard
          icon="📬"
          title="Pending"
          value={pendingCount}
          subtitle="Awaiting response"
        />
        <DashboardCard
          icon="✅"
          title="Accepted"
          value={acceptedCount}
          subtitle="Active mentorships"
        />
      </section>

      <ProfileCard title="Mentorship Requests">
        <div className="filter-tabs">
          <button
            className={`filter-tab ${filter === 'pending' ? 'active' : ''}`}
            onClick={() => setFilter('pending')}
          >
            Pending
          </button>
          <button
            className={`filter-tab ${filter === 'accepted' ? 'active' : ''}`}
            onClick={() => setFilter('accepted')}
          >
            Accepted
          </button>
          <button
            className={`filter-tab ${filter === 'rejected' ? 'active' : ''}`}
            onClick={() => setFilter('rejected')}
          >
            Declined
          </button>
        </div>

        {loading && (
          <div className="state-message">Loading requests...</div>
        )}

        {!loading && error && (
          <div className="state-message error">{error}</div>
        )}

        {!loading && !error && requests.length === 0 && (
          <div className="state-message">
            No {filter} mentorship requests found.
          </div>
        )}

        {!loading && !error && requests.length > 0 && (
          <div className="requests-grid">
            {requests.map((request) => (
              <div key={request.id} className="request-card">
                <div className="request-header">
                  <div className="student-avatar">
                    {request.student?.name?.charAt(0).toUpperCase() || 'S'}
                  </div>
                  <div className="student-info">
                    <h3>{request.student?.name || 'Student'}</h3>
                    <p className="student-email">{request.student?.email}</p>
                  </div>
                </div>

                <div className="request-details">
                  {request.student?.Profile?.department && (
                    <div className="detail-item">
                      <strong>Department:</strong>
                      <span>{request.student.Profile.department}</span>
                    </div>
                  )}
                  {request.student?.Profile?.area_of_interest && (
                    <div className="detail-item">
                      <strong>Interest:</strong>
                      <span>{request.student.Profile.area_of_interest}</span>
                    </div>
                  )}
                  {request.student?.Profile?.specialization && (
                    <div className="detail-item">
                      <strong>Specialization:</strong>
                      <span>{request.student.Profile.specialization}</span>
                    </div>
                  )}
                </div>

                {request.message && (
                  <div className="request-message">
                    <strong>Message:</strong>
                    <p>{request.message}</p>
                  </div>
                )}

                <div className="request-meta">
                  <span className={`status-badge status-${request.status}`}>
                    {request.status}
                  </span>
                  <span className="request-date">
                    {new Date(request.requested_at).toLocaleDateString()}
                  </span>
                </div>

                {filter === 'pending' && (
                  <div className="request-actions">
                    <button
                      onClick={() => handleAccept(request.id)}
                      disabled={processingId === request.id}
                      className="btn btn-accept"
                    >
                      {processingId === request.id ? 'Processing...' : '✓ Accept'}
                    </button>
                    <button
                      onClick={() => handleDecline(request.id)}
                      disabled={processingId === request.id}
                      className="btn btn-decline"
                    >
                      {processingId === request.id ? 'Processing...' : '✗ Decline'}
                    </button>
                  </div>
                )}

                {filter === 'accepted' && (
                  <div className="request-actions">
                    <button
                      onClick={() => navigate(`/alumni/messages/${request.student_id}`)}
                      disabled={processingId === request.id}
                      className="btn btn-chat"
                    >
                      💬 Chat
                    </button>
                    <button
                      onClick={() => handleCancelAccepted(request.id)}
                      disabled={processingId === request.id}
                      className="btn btn-decline"
                    >
                      {processingId === request.id ? 'Processing...' : '✗ Cancel Mentorship'}
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </ProfileCard>

      <style jsx="true">{`
        .filter-tabs {
          display: flex;
          gap: 0.5rem;
          margin-bottom: 1.5rem;
          border-bottom: 2px solid #e5e5e5;
        }
        .filter-tab {
          padding: 0.75rem 1.5rem;
          border: none;
          background: transparent;
          cursor: pointer;
          font-weight: 600;
          color: #666;
          border-bottom: 3px solid transparent;
          transition: all 0.2s;
        }
        .filter-tab:hover {
          color: var(--brand, #4f46e5);
        }
        .filter-tab.active {
          color: var(--brand, #4f46e5);
          border-bottom-color: var(--brand, #4f46e5);
        }
        .state-message {
          text-align: center;
          padding: 3rem 1rem;
          color: #666;
          font-size: 1.1rem;
        }
        .state-message.error {
          color: #c33;
        }
        .requests-grid {
          display: grid;
          gap: 1.5rem;
        }
        .request-card {
          background: #fafafa;
          border: 2px solid #e5e5e5;
          border-radius: 1rem;
          padding: 1.5rem;
          transition: all 0.2s;
        }
        .request-card:hover {
          border-color: #ccc;
          box-shadow: 0 4px 12px rgba(0,0,0,0.08);
        }
        .request-header {
          display: flex;
          align-items: center;
          gap: 1rem;
          margin-bottom: 1rem;
        }
        .student-avatar {
          width: 56px;
          height: 56px;
          border-radius: 50%;
          background: linear-gradient(135deg, var(--brand, #4f46e5), #7c3aed);
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.5rem;
          font-weight: 700;
        }
        .student-info h3 {
          margin: 0;
          font-size: 1.25rem;
          color: #222;
        }
        .student-email {
          margin: 0.25rem 0 0;
          font-size: 0.9rem;
          color: #666;
        }
        .request-details {
          display: grid;
          gap: 0.75rem;
          margin: 1rem 0;
        }
        .detail-item {
          display: flex;
          justify-content: space-between;
          padding: 0.5rem 0;
        }
        .detail-item strong {
          color: #555;
          font-size: 0.95rem;
        }
        .detail-item span {
          color: #222;
          font-weight: 500;
        }
        .request-message {
          margin: 1rem 0;
          padding: 1rem;
          background: white;
          border-radius: 0.5rem;
          border-left: 4px solid var(--brand, #4f46e5);
        }
        .request-message strong {
          display: block;
          margin-bottom: 0.5rem;
          color: #222;
        }
        .request-message p {
          margin: 0;
          color: #444;
          line-height: 1.6;
        }
        .request-meta {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin: 1rem 0;
          padding-top: 1rem;
          border-top: 1px solid #e5e5e5;
        }
        .status-badge {
          padding: 0.4rem 0.75rem;
          border-radius: 0.5rem;
          font-size: 0.85rem;
          font-weight: 700;
          text-transform: uppercase;
        }
        .status-pending {
          background: #fef3c7;
          color: #92400e;
        }
        .status-accepted {
          background: #d1fae5;
          color: #065f46;
        }
        .status-rejected {
          background: #fee2e2;
          color: #991b1b;
        }
        .request-date {
          font-size: 0.9rem;
          color: #666;
        }
        .request-actions {
          display: flex;
          gap: 1rem;
          margin-top: 1rem;
        }
        .btn {
          flex: 1;
          padding: 0.75rem 1.5rem;
          border: none;
          border-radius: 0.5rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
        }
        .btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }
        .btn-accept {
          background: #10b981;
          color: white;
        }
        .btn-accept:hover:not(:disabled) {
          background: #059669;
          transform: translateY(-1px);
        }
        .btn-decline {
          background: #ef4444;
          color: white;
        }
        .btn-decline:hover:not(:disabled) {
          background: #dc2626;
          transform: translateY(-1px);
        }
        .btn-chat {
          background: var(--brand, #4f46e5);
          color: white;
        }
        .btn-chat:hover {
          background: #4338ca;
          transform: translateY(-1px);
        }
      `}</style>
    </DashboardLayout>
  );
}
