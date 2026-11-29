import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { initials } from '../lib/text';
import { Link, NavLink, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { logout, useCurrentUser, useSessions } from '../lib/store';
import { computeStats } from '../lib/stats';
import { LotusMark } from './Motifs';
import { IconBook, IconFlame, IconHome, IconLayers, IconLogout, IconMetronome, IconMusic, IconUser } from './Icons';
import './Shell.css';

const nav = [
  { to: '/dashboard', label: 'Home', icon: IconHome },
  { to: '/adavu', label: 'Adavus', icon: IconBook },
  { to: '/practice', label: 'Practice', icon: IconMetronome },
  { to: '/combination', label: 'Combinations', icon: IconLayers },
  { to: '/songs', label: 'Songs', icon: IconMusic },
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
          <Link to="/profile" role="menuitem" onClick={() => setOpen(false)}>
            <IconUser /> Profile and history
          </Link>
          <button
            role="menuitem"
            onClick={() => {
              logout();
              navigate('/');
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
  const sessions = useSessions();
  const stats = useMemo(() => computeStats(sessions), [sessions]);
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
          </nav>
          <div className="topbar-right">
            <Link to="/profile" className={`streak-chip ${stats.streak > 0 ? 'lit' : ''}`} title="Practice streak">
              <IconFlame />
              <span>
                {stats.streak} <small>{stats.streak === 1 ? 'day' : 'days'}</small>
              </span>
            </Link>
            <UserMenu />
          </div>
        </div>
        <ZariBorder />
      </header>
      <main id="main">
        <Outlet />
      </main>
      <nav className="tabbar" aria-label="Main">
        {[...nav, { to: '/profile', label: 'Profile', icon: IconUser }].map((n) => (
          <NavLink key={n.to} to={n.to} className={({ isActive }) => (isActive ? 'active' : '')}>
            <n.icon />
            <span>{n.label === 'Combinations' ? 'Combos' : n.label}</span>
          </NavLink>
        ))}
      </nav>
      <footer className="app-foot">
        <LotusMark size={22} />
        <p>Natyam · The Digital World of Dance. Preserving tradition, practising with technology.</p>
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
