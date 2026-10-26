import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const linkClass = ({ isActive }) =>
  `block rounded-lg px-3 py-2 text-sm font-medium transition ${
    isActive
      ? 'bg-[var(--sf-accent-soft)] text-[var(--sf-accent-strong)]'
      : 'text-[var(--sf-muted)] hover:bg-[var(--sf-surface-2)] hover:text-[var(--sf-text)]'
  }`;

const Sidebar = ({ collapsed, mobileOpen, onNavigate }) => {
  const { user } = useAuth();

  const links = [
    { to: '/dashboard', label: 'Monitor' },
    { to: '/explore', label: 'Recorded hotspots' },
    { to: '/routes', label: 'City explorer' },
    { to: '/analytics', label: 'Analytics' },
  ];

  if (user?.role === 'admin') {
    links.push({ to: '/users', label: 'Users' });
  }

  return (
    <aside
      className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-[var(--sf-border)] bg-[var(--sf-surface)] transition-transform lg:static lg:translate-x-0 ${
        collapsed ? 'lg:w-20' : 'lg:w-64'
      } ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
    >
      <div className="border-b border-[var(--sf-border)] px-4 py-4">
        <NavLink to="/dashboard" className="block font-semibold tracking-tight" onClick={onNavigate}>
          {collapsed ? 'SF' : (
            <>
              Shehar <span className="text-[var(--sf-accent)]">Flow</span>
            </>
          )}
        </NavLink>
        {!collapsed && (
          <p className="mt-1 text-xs text-[var(--sf-muted)]">Recorded traffic hotspots</p>
        )}
      </div>
      <nav className="flex-1 space-y-1 p-3" aria-label="Application">
        {links.map((link) => (
          <NavLink key={link.to} to={link.to} className={linkClass} onClick={onNavigate}>
            {collapsed ? link.label.slice(0, 1) : link.label}
          </NavLink>
        ))}
      </nav>
      <div className="border-t border-[var(--sf-border)] p-3 text-xs text-[var(--sf-muted)]">
        {!collapsed && (
          <p>
            Updates refresh when hotspot records change. This is not a live traffic feed.
          </p>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;
