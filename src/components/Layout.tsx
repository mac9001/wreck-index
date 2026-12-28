import type { ReactNode } from 'react';
import { Link, NavLink } from 'react-router-dom';

export function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="container header-inner">
          <Link to="/" className="brand">
            <svg viewBox="0 0 36 36" width="32" height="32" aria-hidden="true">
              <rect width="36" height="36" rx="8" fill="#0d1b24" stroke="#b8894f" strokeWidth="1.5" />
              <circle cx="18" cy="18" r="12.5" stroke="#22d3ee" strokeWidth="1" strokeOpacity="0.45" strokeDasharray="2 2" />
              <circle cx="18" cy="9.5" r="2.2" stroke="#22d3ee" strokeWidth="1.6" fill="none" />
              <path d="M18 11.7V26.5" stroke="#eef6f9" strokeWidth="1.9" strokeLinecap="round" />
              <path d="M12.5 16H23.5" stroke="#b8894f" strokeWidth="1.8" strokeLinecap="round" />
              <path d="M10.5 21C10.5 25.5 13.8 27.5 18 27.5C22.2 27.5 25.5 25.5 25.5 21" stroke="#22d3ee" strokeWidth="1.8" fill="none" strokeLinecap="round" />
            </svg>
            <span>Wreck Index</span>
          </Link>
          <nav className="nav-links" aria-label="Primary navigation">
            <NavLink to="/" end>Atlas</NavLink>
            <NavLink to="/wrecks/">Wrecks</NavLink>
            <NavLink to="/lists/">Top 10 Lists</NavLink>
            <NavLink to="/compare/">Compare</NavLink>
            <NavLink to="/about/">About</NavLink>
          </nav>
        </div>
      </header>
      <main className="main-content">{children}</main>
      <footer className="site-footer">
        <div className="container footer-inner">
          <p className="muted">
            Shipwrecks Index (Wreck Index) &middot; Open-data atlas of 100 iconic world shipwrecks &middot; Part of the{' '}
            <a href="https://mainindex.fun">mainindex.fun</a> network
          </p>
          <div className="footer-links">
            <Link to="/wrecks/">All Wrecks</Link>
            <Link to="/lists/">Top 10 Lists</Link>
            <Link to="/compare/">Compare</Link>
            <Link to="/about/">About</Link>
            <Link to="/contact/">Contact</Link>
            <Link to="/privacy/">Privacy</Link>
            <Link to="/terms/">Terms</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
