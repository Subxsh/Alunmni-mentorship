import { useNavigate } from 'react-router-dom';

export default function Navbar({ title, user, onLogout, onToggleSidebar }) {
  const navigate = useNavigate();

  const handleProfile = () => {
    const profilePath = {
      student: '/student/profile',
      alumni: '/alumni/profile',
      admin: '/profile'
    }[user?.role] || '/profile';
    navigate(profilePath);
  };

  return (
    <header className="app-navbar">
      <button className="icon-btn sidebar-toggle" onClick={onToggleSidebar} aria-label="Toggle sidebar">
        ☰
      </button>
      <div className="navbar-title-wrap">
        <h1 className="navbar-title">{title}</h1>
        <p className="navbar-subtitle">Alumni Student Network Portal</p>
      </div>
      <div className="navbar-actions">
        <button className="soft-btn" onClick={handleProfile}>Profile</button>
        <div className="navbar-user-chip">
          <span className="avatar-sm">{user?.name?.[0] || 'U'}</span>
          <span>{user?.name || user?.email || 'User'}</span>
        </div>
        <button className="danger-btn" onClick={onLogout}>Logout</button>
      </div>
    </header>
  );
}
