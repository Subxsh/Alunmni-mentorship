import { useMemo, useState } from 'react';
import Navbar from './Navbar';
import Sidebar from './Sidebar';

/**
 * Role-based navigation links
 * Each role sees only the appropriate menu items
 */
const roleLinks = {
  student: [
    { to: '/student/dashboard', label: 'Dashboard', icon: '📊' },
    { to: '/student/profile', label: 'Profile', icon: '👤' },
    { to: '/student/alumni', label: 'Alumni Directory', icon: '🎓' },
    { to: '/student/messages', label: 'Messages', icon: '💬' },
    { to: '/logout', label: 'Logout', icon: '🚪' }
  ],
  alumni: [
    { to: '/alumni/dashboard', label: 'Dashboard', icon: '📊' },
    { to: '/alumni/profile', label: 'Profile', icon: '👤' },
    { to: '/alumni/requests', label: 'Mentorship Requests', icon: '📋' },
    { to: '/alumni/messages', label: 'Messages / Chat', icon: '💬' },
    { to: '/logout', label: 'Logout', icon: '🚪' }
  ],
  admin: [
    { to: '/admin/dashboard', label: 'Dashboard', icon: '📊' },
    { to: '/admin/students', label: 'Manage Students', icon: '👨‍🎓' },
    { to: '/admin/alumni', label: 'Manage Alumni', icon: '🎓' },
    { to: '/admin/requests', label: 'Mentorship Requests', icon: '📋' },
    { to: '/admin/resources', label: 'Resources', icon: '📚' },
    { to: '/admin/feedback', label: 'Feedback', icon: '⭐' },
    { to: '/logout', label: 'Logout', icon: '🚪' }
  ]
};

export default function Layout({ title, user, onLogout, children, links, className = '' }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navLinks = useMemo(() => {
    if (links?.length) return links;
    return roleLinks[user?.role] || [];
  }, [links, user?.role]);

  return (
    <div className={`app-shell-bg ${className}`}>
      <div className="app-shell-overlay" />
      <div className="app-shell">
        <Sidebar links={navLinks} isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        <div className="app-main">
          <Navbar
            title={title}
            user={user}
            onLogout={onLogout}
            onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
          />
          <main className="app-content">{children}</main>
        </div>
      </div>
    </div>
  );
}
