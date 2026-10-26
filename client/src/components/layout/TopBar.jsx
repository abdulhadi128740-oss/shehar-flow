import { useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import ThemeToggle from '../common/ThemeToggle';

const TITLES = {
  '/dashboard': 'Monitor',
  '/explore': 'Recorded hotspots',
  '/routes': 'City explorer',
  '/analytics': 'Analytics',
  '/users': 'User management',
  '/about': 'About',
  '/contact': 'Contact',
};

const TopBar = ({ onMenu, onCollapse, cityLabel }) => {
  const location = useLocation();
  const { user, logout } = useAuth();
  const title = TITLES[location.pathname] || 'Shehar Flow';

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-[var(--sf-border)] bg-[var(--sf-surface)]/95 px-4 py-3 backdrop-blur">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          className="rounded-lg border border-[var(--sf-border)] px-3 py-2 text-sm lg:hidden"
          onClick={onMenu}
          aria-label="Open navigation"
        >
          Menu
        </button>
        <button
          type="button"
          className="hidden rounded-lg border border-[var(--sf-border)] px-3 py-2 text-sm lg:inline"
          onClick={onCollapse}
          aria-label="Collapse navigation"
        >
          ☰
        </button>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{title}</p>
          {cityLabel && (
            <p className="truncate text-xs text-[var(--sf-muted)]">{cityLabel}</p>
          )}
        </div>
      </div>
      <div className="flex items-center gap-2 sm:gap-3">
        <ThemeToggle />
        {user && (
          <div className="flex items-center gap-2">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-medium">{user.name}</p>
              <p className="text-xs capitalize text-[var(--sf-muted)]">{user.role}</p>
            </div>
            <button
              type="button"
              onClick={logout}
              className="rounded-lg border border-[var(--sf-border)] px-3 py-2 text-sm hover:border-[var(--sf-danger)]"
            >
              Logout
            </button>
          </div>
        )}
      </div>
    </header>
  );
};

export default TopBar;
