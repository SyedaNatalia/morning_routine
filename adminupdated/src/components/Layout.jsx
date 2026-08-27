import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const NAV_ITEMS = [
  { section: 'Overview', items: [{ to: '/', label: 'Dashboard' }] },
  {
    section: 'Manage',
    items: [
      { to: '/users', label: 'Users' },
      { to: '/routines', label: 'Routines & Templates' },
      { to: '/activity-log', label: 'Activity Log' },
    ],
  },
  {
    section: 'Configuration',
    items: [
      { to: '/email-settings', label: 'Email Settings' },
      { to: '/email-templates', label: 'Email Templates' },
    ],
  },
  {
    section: 'Marketing Site',
    items: [
      { to: '/how-it-works', label: 'How It Works' },
      { to: '/faqs', label: 'FAQs' },
      { to: '/blog', label: 'Blog' },
    ],
  },
];

export default function Layout({ title, subtitle, children }) {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">☀️</div>
          <div>
            <div className="brand-name">Morning Routine</div>
            <div className="brand-sub">Admin</div>
          </div>
        </div>

        {NAV_ITEMS.map((group) => (
          <div key={group.section}>
            <div className="nav-eyebrow">{group.section}</div>
            {group.items.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) => 'nav-item' + (isActive ? ' active' : '')}
              >
                <span className="dot"></span> {item.label}
              </NavLink>
            ))}
          </div>
        ))}

        <div className="sidebar-foot">
          <div className="avatar-sm">AD</div>
          <div>
            <div className="who">Admin</div>
            <div className="role">Super Admin</div>
          </div>
          <button className="logout-btn" onClick={handleLogout} title="Log out">
            ⏻
          </button>
        </div>
      </aside>

      <div className="main">
        <div className="topbar">
          <div>
            <div className="page-title">{title}</div>
            {subtitle && <div className="page-sub">{subtitle}</div>}
          </div>
        </div>
        <div className="content">{children}</div>
      </div>
    </div>
  );
}
