import { useEffect, useState, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import DashboardLayout from '../components/layout/DashboardLayout';
import ProfileCard from '../components/layout/ProfileCard';
import { messageAPI } from '../api/apiService';
import { useAuth } from '../context/AuthContext';

export default function AlumniMessages() {
  const navigate = useNavigate();
  const { userId: chatUserId } = useParams();
  const { user, logout } = useAuth();
  
  const [conversations, setConversations] = useState([]);
  const [messages, setMessages] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (!user || user.role !== 'alumni') {
      navigate('/login');
      return;
    }

    fetchConversations();
  }, [navigate, user]);

  useEffect(() => {
    if (chatUserId) {
      loadConversation(parseInt(chatUserId));
    }
  }, [chatUserId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const fetchConversations = async () => {
    try {
      setLoading(true);
      const response = await messageAPI.getConversations();
      setConversations(response.data.data || []);
    } catch (err) {
      console.error('Failed to load conversations:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadConversation = async (userId) => {
    try {
      const response = await messageAPI.getConversation(userId);
      setMessages(response.data.data || []);
      
      // Find user info from conversations
      const conv = conversations.find((c) => c.userId === userId);
      setSelectedUser({
        id: userId,
        name: conv?.userName || 'User'
      });

      // Mark messages as read
      await messageAPI.markAsRead(userId);
      
      // Refresh conversations to update unread count
      fetchConversations();
    } catch (err) {
      console.error('Failed to load conversation:', err);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    
    if (!newMessage.trim() || !selectedUser) return;

    try {
      setSending(true);
      await messageAPI.sendMessage({
        receiver_id: selectedUser.id,
        message: newMessage.trim()
      });

      // Reload conversation
      await loadConversation(selectedUser.id);
      setNewMessage('');
    } catch (err) {
      alert('Failed to send message');
    } finally {
      setSending(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <DashboardLayout title="Messages" user={user} onLogout={handleLogout}>
      <div className="messages-container">
        {/* Conversations Sidebar */}
        <div className="conversations-sidebar">
          <h3>Conversations</h3>
          
          {loading && <div className="loading-state">Loading...</div>}
          
          {!loading && conversations.length === 0 && (
            <div className="empty-state">
              <p>No conversations yet.</p>
              <p className="hint">
                Accept mentorship requests to start chatting with students.
              </p>
            </div>
          )}

          {!loading && conversations.length > 0 && (
            <div className="conversations-list">
              {conversations.map((conv) => (
                <div
                  key={conv.userId}
                  className={`conversation-item ${
                    selectedUser?.id === conv.userId ? 'active' : ''
                  }`}
                  onClick={() => navigate(`/alumni/messages/${conv.userId}`)}
                >
                  <div className="conv-avatar">
                    {conv.userName.charAt(0).toUpperCase()}
                  </div>
                  <div className="conv-info">
                    <div className="conv-name">{conv.userName}</div>
                    <div className="conv-last-message">
                      {conv.lastMessage ? conv.lastMessage.substring(0, 40) : 'No messages yet'}
                      {conv.lastMessage && conv.lastMessage.length > 40 ? '...' : ''}
                    </div>
                  </div>
                  {conv.unreadCount > 0 && (
                    <div className="unread-badge">{conv.unreadCount}</div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Messages Area */}
        <div className="messages-area">
          {!selectedUser && (
            <div className="no-conversation-selected">
              <p>👋 Select a conversation to start chatting</p>
            </div>
          )}

          {selectedUser && (
            <>
              <div className="messages-header">
                <div className="header-avatar">
                  {selectedUser.name.charAt(0).toUpperCase()}
                </div>
                <h3>{selectedUser.name}</h3>
              </div>

              <div className="messages-list">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`message ${
                      msg.sender_id === user.id ? 'sent' : 'received'
                    }`}
                  >
                    <div className="message-bubble">{msg.message}</div>
                    <div className="message-time">
                      {new Date(msg.created_at).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </div>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>

              <form onSubmit={handleSendMessage} className="message-input-form">
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Type your message..."
                  disabled={sending}
                  className="message-input"
                />
                <button
                  type="submit"
                  disabled={sending || !newMessage.trim()}
                  className="send-button"
                >
                  {sending ? '...' : '📤'}
                </button>
              </form>
            </>
          )}
        </div>
      </div>

      <style jsx="true">{`
        .messages-container {
          display: grid;
          grid-template-columns: 320px 1fr;
          gap: 1rem;
          height: calc(100vh - 200px);
          max-height: 700px;
          background: white;
          border-radius: 1rem;
          overflow: hidden;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
        }

        /* Conversations Sidebar */
        .conversations-sidebar {
          background: #f8f8f8;
          border-right: 2px solid #e5e5e5;
          display: flex;
          flex-direction: column;
          overflow: hidden;
        }
        .conversations-sidebar h3 {
          padding: 1.5rem;
          margin: 0;
          border-bottom: 2px solid #e5e5e5;
          background: white;
        }
        .loading-state,
        .empty-state {
          padding: 2rem 1rem;
          text-align: center;
          color: #666;
        }
        .hint {
          font-size: 0.85rem;
          color: #999;
          margin-top: 0.5rem;
        }
        .conversations-list {
          flex: 1;
          overflow-y: auto;
          padding: 0.5rem;
        }
        .conversation-item {
          display: flex;
          align-items: center;
          gap: 1rem;
          padding: 1rem;
          border-radius: 0.75rem;
          cursor: pointer;
          transition: all 0.2s;
          margin-bottom: 0.5rem;
          position: relative;
        }
        .conversation-item:hover {
          background: #e5e5e5;
        }
        .conversation-item.active {
          background: var(--brand, #4f46e5);
          color: white;
        }
        .conversation-item.active .conv-last-message {
          color: rgba(255, 255, 255, 0.8);
        }
        .conv-avatar {
          width: 48px;
          height: 48px;
          border-radius: 50%;
          background: linear-gradient(135deg, var(--brand, #4f46e5), #7c3aed);
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
          font-size: 1.25rem;
          flex-shrink: 0;
        }
        .conversation-item.active .conv-avatar {
          background: white;
          color: var(--brand, #4f46e5);
        }
        .conv-info {
          flex: 1;
          min-width: 0;
        }
        .conv-name {
          font-weight: 600;
          font-size: 1rem;
          margin-bottom: 0.25rem;
        }
        .conv-last-message {
          font-size: 0.85rem;
          color: #666;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .unread-badge {
          background: #ef4444;
          color: white;
          border-radius: 50%;
          width: 24px;
          height: 24px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 0.75rem;
          font-weight: 700;
          flex-shrink: 0;
        }

        /* Messages Area */
        .messages-area {
          display: flex;
          flex-direction: column;
          background: white;
        }
        .no-conversation-selected {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #666;
          font-size: 1.1rem;
        }
        .messages-header {
          padding: 1.5rem;
          border-bottom: 2px solid #e5e5e5;
          display: flex;
          align-items: center;
          gap: 1rem;
        }
        .header-avatar {
          width: 48px;
          height: 48px;
          border-radius: 50%;
          background: linear-gradient(135deg, var(--brand, #4f46e5), #7c3aed);
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
          font-size: 1.25rem;
        }
        .messages-header h3 {
          margin: 0;
          font-size: 1.25rem;
        }
        .messages-list {
          flex: 1;
          overflow-y: auto;
          padding: 1.5rem;
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }
        .message {
          display: flex;
          flex-direction: column;
          max-width: 70%;
        }
        .message.sent {
          align-self: flex-end;
          align-items: flex-end;
        }
        .message.received {
          align-self: flex-start;
          align-items: flex-start;
        }
        .message-bubble {
          padding: 0.75rem 1rem;
          border-radius: 1rem;
          word-wrap: break-word;
        }
        .message.sent .message-bubble {
          background: var(--brand, #4f46e5);
          color: white;
          border-bottom-right-radius: 0.25rem;
        }
        .message.received .message-bubble {
          background: #f0f0f0;
          color: #222;
          border-bottom-left-radius: 0.25rem;
        }
        .message-time {
          font-size: 0.75rem;
          color: #999;
          margin-top: 0.25rem;
        }
        .message-input-form {
          padding: 1rem 1.5rem;
          border-top: 2px solid #e5e5e5;
          display: flex;
          gap: 1rem;
        }
        .message-input {
          flex: 1;
          padding: 0.75rem 1rem;
          border: 2px solid #e5e5e5;
          border-radius: 2rem;
          font-size: 1rem;
          outline: none;
        }
        .message-input:focus {
          border-color: var(--brand, #4f46e5);
        }
        .send-button {
          width: 48px;
          height: 48px;
          border: none;
          background: var(--brand, #4f46e5);
          color: white;
          border-radius: 50%;
          font-size: 1.25rem;
          cursor: pointer;
          transition: all 0.2s;
        }
        .send-button:hover:not(:disabled) {
          background: #4338ca;
          transform: scale(1.05);
        }
        .send-button:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        @media (max-width: 900px) {
          .messages-container {
            grid-template-columns: 1fr;
          }
          .conversations-sidebar {
            display: ${selectedUser ? 'none' : 'flex'};
          }
          .messages-area {
            display: ${selectedUser ? 'flex' : 'none'};
          }
        }
      `}</style>
    </DashboardLayout>
  );
}
