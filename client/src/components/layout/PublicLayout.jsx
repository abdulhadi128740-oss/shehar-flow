import { Link } from 'react-router-dom';
import ThemeToggle from '../common/ThemeToggle';

const PublicLayout = ({ children }) => (
  <div className="min-h-screen bg-[var(--sf-bg)] text-[var(--sf-text)]">
    <header className="sticky top-0 z-30 border-b border-[var(--sf-border)] bg-[var(--sf-surface)]/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-4">
        <Link to="/" className="font-semibold tracking-tight">
          Shehar <span className="text-[var(--sf-accent)]">Flow</span>
        </Link>
        <nav className="flex items-center gap-3 text-sm">
          <Link to="/about" className="hidden text-[var(--sf-muted)] hover:text-[var(--sf-text)] sm:inline">
            About
          </Link>
          <Link to="/contact" className="hidden text-[var(--sf-muted)] hover:text-[var(--sf-text)] sm:inline">
            Contact
          </Link>
          <ThemeToggle />
          <Link
            to="/login"
            className="rounded-lg bg-[var(--sf-accent)] px-4 py-2 font-medium text-slate-950"
          >
            Sign in
          </Link>
        </nav>
      </div>
    </header>
    {children}
  </div>
);

export default PublicLayout;
