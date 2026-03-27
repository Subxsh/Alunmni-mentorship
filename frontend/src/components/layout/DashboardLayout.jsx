import Layout from './Layout';
import '../../styles/studentDashboard.css';

// Shared dashboard shell used by student, alumni, and admin pages.
export default function DashboardLayout({ title, user, onLogout, children, links }) {
	return (
		<Layout title={title} user={user} onLogout={onLogout} links={links} className="dashboard-shell">
			{children}
		</Layout>
	);
}
