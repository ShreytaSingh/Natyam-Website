import { useEffect, useRef, useState, type ReactNode } from 'react';
import { initials } from '../lib/text';
import { Link, NavLink, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { logout, useCurrentUser } from '../lib/store';
import { LotusMark } from './Motifs';
import { IconBook, IconHome, IconLayers, IconLogout, IconMetronome, IconMusic } from './Icons';
import './Shell.css';

const nav = [
  { to: '/dashboard', label: 'Home', icon: IconHome },
  { to: '/adavu', label: 'Adavus', icon: IconBook },
];

/** Modules planned for the next phases. Shown in the navigation but not yet available. */
const upcoming = [
  { label: 'Practice', short: 'Practice', icon: IconMetronome },
  { label: 'Combinations', short: 'Combos', icon: IconLayers },
  { label: 'Songs', short: 'Songs', icon: IconMusic },
];

export function Brand({ to = '/dashboard' }: { to?: string }) {
  return (
    <Link to={to} className="brand" aria-label="Natyam home">
      <LotusMark size={34} className="brand-mark" />
      <span className="brand-word">Natyam</span>
    </Link>
  );
}

export function ZariBorder({ className = '' }: { className?: string }) {
  return <div className={`zari ${className}`} aria-hidden />;
}

function UserMenu() {
  const user = useCurrentUser();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', esc);
    };
  }, [open]);
  if (!user) return null;
  return (
    <div className="user-menu" ref={ref}>
      <button className="avatar" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-haspopup="menu" aria-label="Account menu">
        {initials(user.name)}
      </button>
      {open && (
        <div className="user-pop" role="menu">
          <div className="user-pop-head">
            <strong>{user.name}</strong>
            <span>{user.email}</span>
          </div>
          <div className="user-pop-facts">
            <span className={`level lvl-${user.level}`}>{user.level}</span>
            <span>{user.style} bani</span>
          </div>
          <button
            role="menuitem"
            onClick={() => {
              logout();
              navigate('/login');
            }}
          >
            <IconLogout /> Log out
          </button>
        </div>
      )}
    </div>
  );
}

export function AppShell() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [pathname]);
  return (
    <div className="shell">
      <header className="topbar">
        <div className="topbar-inner">
          <Brand />
          <nav className="mainnav" aria-label="Main">
            {nav.map((n) => (
              <NavLink key={n.to} to={n.to} className={({ isActive }) => (isActive ? 'active' : '')}>
                {n.label}
              </NavLink>
            ))}
            {upcoming.map((n) => (
              <span key={n.label} className="nav-soon" aria-disabled="true" title="Coming in the next phase">
                {n.label}
                <small>Soon</small>
              </span>
            ))}
          </nav>
          <div className="topbar-right">
            <UserMenu />
          </div>
        </div>
        <ZariBorder />
      </header>
      <main id="main">
        <Outlet />
      </main>
      <nav className="tabbar tabbar-5" aria-label="Main">
        {nav.map((n) => (
          <NavLink key={n.to} to={n.to} className={({ isActive }) => (isActive ? 'active' : '')}>
            <n.icon />
            <span>{n.label}</span>
          </NavLink>
        ))}
        {upcoming.map((n) => (
          <span key={n.label} className="tab-soon" aria-disabled="true" title="Coming in the next phase">
            <n.icon />
            <span>{n.short}</span>
          </span>
        ))}
      </nav>
      <footer className="app-foot">
        <LotusMark size={22} />
        <p>Natyam, the digital world of dance. Preserving tradition, practising with technology.</p>
        <p className="credit">A Software Engineering Lab project by Shreyta Singh (2612191017)</p>
      </footer>
    </div>
  );
}

export function RequireAuth() {
  const user = useCurrentUser();
  const loc = useLocation();
  if (!user) return <Navigate to="/login" replace state={{ from: loc.pathname + loc.search }} />;
  return <AppShell />;
}

export function GuestOnly({ children }: { children: ReactNode }) {
  const user = useCurrentUser();
  if (user) return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
}
