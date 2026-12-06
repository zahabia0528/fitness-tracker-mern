import React, { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Activity,
  BarChart3,
  Bell,
  Dumbbell,
  FileSpreadsheet,
  HelpCircle,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  Settings,
  TrendingUp,
  User,
  Utensils,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../utils/api';

const NAV_MAIN = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/workouts', label: 'Workouts', icon: Dumbbell },
  { to: '/nutrition', label: 'Nutrition', icon: Utensils },
  { to: '/progress', label: 'Progress', icon: TrendingUp },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
];

const NAV_TOOLS = [
  { to: '/search', label: 'Search & People', icon: Search },
  { to: '/alerts', label: 'Alerts & Inbox', icon: Bell, showBadge: true },
  { to: '/reports', label: 'Reports & Export', icon: FileSpreadsheet },
];

const NAV_ACCOUNT = [
  { to: '/profile', label: 'My Profile', icon: User },
  { to: '/settings', label: 'Settings', icon: Settings },
  { to: '/support', label: 'Help & Support', icon: HelpCircle },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [dueReminder, setDueReminder] = useState(null);

  useEffect(() => {
    apiRequest('/notifications')
      .then((list) => setUnreadCount(list.filter((n) => !n.read).length))
      .catch(() => {});
  }, [location.pathname]);

  // Live check every 30s if an active reminder matches current local HH:MM
  useEffect(() => {
    let active = true;
    async function checkDueReminders() {
      try {
        const list = await apiRequest('/reminders');
        if (!active) return;
        const now = new Date();
        const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
        const day = now.getDay();
        const match = list.find((r) => {
          if (!r.active || r.time !== hhmm) return false;
          if (r.frequency === 'weekdays' && (day === 0 || day === 6)) return false;
          return true;
        });
        if (match) {
          const shownKey = `pulsefit_rem_${match._id}_${now.toDateString()}_${hhmm}`;
          if (!sessionStorage.getItem(shownKey)) {
            sessionStorage.setItem(shownKey, '1');
            setDueReminder(match);
          }
        }
      } catch {
        // ignore background check failure
      }
    }
    checkDueReminders();
    const timer = setInterval(checkDueReminders, 30000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, []);

  function handleLogout() {
    logout();
    navigate('/login');
  }

  const initials = (user?.name || 'U')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="app-shell">
      <div
        className={`sidebar-backdrop ${sidebarOpen ? 'open' : ''}`}
        onClick={() => setSidebarOpen(false)}
      />

      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`} aria-label="Main navigation">
        <div className="flex-between">
          <NavLink to="/dashboard" className="brand" onClick={() => setSidebarOpen(false)}>
            <span className="brand-badge">
              <Activity size={18} strokeWidth={2.5} />
            </span>
            <span>PulseFit</span>
          </NavLink>
          <button
            className="btn btn-icon mobile-menu-btn"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close navigation menu"
          >
            <X size={18} />
          </button>
        </div>

        <div>
          <div className="nav-section-label">Tracking</div>
          <nav className="nav-links">
            {NAV_MAIN.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                  onClick={() => setSidebarOpen(false)}
                >
                  <Icon size={17} />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div>
          <div className="nav-section-label">Tools</div>
          <nav className="nav-links">
            {NAV_TOOLS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                  onClick={() => setSidebarOpen(false)}
                >
                  <Icon size={17} />
                  <span>{item.label}</span>
                  {item.showBadge && unreadCount > 0 && <span className="nav-badge">{unreadCount}</span>}
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div>
          <div className="nav-section-label">Account</div>
          <nav className="nav-links">
            {NAV_ACCOUNT.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                  onClick={() => setSidebarOpen(false)}
                >
                  <Icon size={17} />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="sidebar-footer">
          <NavLink to="/profile" className="user-mini" onClick={() => setSidebarOpen(false)}>
            <div className="avatar">
              {user?.profilePicture ? <img src={user.profilePicture} alt={user.name} /> : initials}
            </div>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: '0.86rem', fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {user?.name}
              </div>
              <div className="muted" style={{ fontSize: '0.75rem' }}>
                @{user?.username}
              </div>
            </div>
          </NavLink>
          <button className="btn btn-sm" onClick={handleLogout} style={{ width: '100%' }}>
            <LogOut size={15} /> Log Out
          </button>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div className="flex-row">
            <button
              className="btn btn-icon mobile-menu-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu size={18} />
            </button>
            <NavLink to="/dashboard" className="topbar-mobile-brand">
              <span className="brand-badge" style={{ width: 26, height: 26, borderRadius: 7 }}>
                <Activity size={14} strokeWidth={2.5} />
              </span>
              <span>PulseFit</span>
            </NavLink>
            <span className="tag topbar-desktop-meta">MERN Fitness Suite</span>
            <span className="muted topbar-desktop-meta" style={{ fontSize: '0.82rem' }}>
              Goal: {user?.fitnessGoal || 'Stay Fit & Active'}
            </span>
          </div>

          <div className="flex-row">
            <NavLink to="/" className="btn btn-sm" title="View Landing Page">
              <Home size={15} /> Home
            </NavLink>
            <NavLink to="/alerts" className="btn btn-icon" aria-label="Notifications">
              <Bell size={17} />
            </NavLink>
          </div>
        </header>

        <main className="page-content">
          {dueReminder && (
            <div className="due-alert-banner" role="alert">
              <div>
                <strong>Reminder Due ({dueReminder.time}):</strong> {dueReminder.title}{' '}
                <span className="tag" style={{ marginLeft: 6 }}>{dueReminder.type}</span>
              </div>
              <button className="btn btn-sm" onClick={() => setDueReminder(null)}>
                Dismiss
              </button>
            </div>
          )}
          <Outlet context={{ refreshUnread: () => apiRequest('/notifications').then((l) => setUnreadCount(l.filter((n) => !n.read).length)).catch(() => {}) }} />
        </main>
      </div>
    </div>
  );
}
