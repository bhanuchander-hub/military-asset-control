import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const NAV = [
  { to: '/', label: 'Dashboard', icon: '▦', exact: true },
  { to: '/assets', label: 'Assets', icon: '◈' },
  { to: '/transfers', label: 'Transfers', icon: '⇄' },
  { to: '/assignments', label: 'Assignments', icon: '◎' },
  { to: '/purchases', label: 'Purchases', icon: '+', roles: ['admin', 'logistics'] },
  { to: '/audit', label: 'Audit Log', icon: '☰', roles: ['admin', 'commander'] },
  { to: '/admin', label: 'Administration', icon: '⚙', roles: ['admin'] },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);

  const handleLogout = () => { logout(); navigate('/login'); };

  const visibleNav = NAV.filter(n => !n.roles || n.roles.includes(user?.role));

  const roleColor = { admin: '#f85149', commander: '#d29922', logistics: '#3fb950' };

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      {/* Sidebar */}
      <aside style={{
        width: collapsed ? 60 : 'var(--sidebar-width)',
        background: 'var(--bg-secondary)',
        borderRight: '1px solid var(--border)',
        display: 'flex',
        flexDirection: 'column',
        transition: 'width 0.2s',
        overflow: 'hidden',
        flexShrink: 0,
        position: 'sticky',
        top: 0,
        height: '100vh',
      }}>
        {/* Logo */}
        <div style={{
  padding: '20px 16px',
  borderBottom: '1px solid var(--border)',
  display: 'flex',
  alignItems: 'center',
  gap: 12,
}}>
  {/* Logo Badge */}
  <div style={{
    width: 38,
    height: 38,
    background: '#1a1a1a',
    border: '2px solid var(--accent)',
    borderRadius: 2,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    position: 'relative',
    boxShadow: '2px 2px 0px var(--accent)',
  }}>
    {/* Corner notches — tactical feel */}
    <div style={{
      position: 'absolute', top: 2, left: 2,
      width: 5, height: 5,
      borderTop: '1.5px solid var(--accent)',
      borderLeft: '1.5px solid var(--accent)',
    }} />
    <div style={{
      position: 'absolute', bottom: 2, right: 2,
      width: 5, height: 5,
      borderBottom: '1.5px solid var(--accent)',
      borderRight: '1.5px solid var(--accent)',
    }} />
    {/* Shield / crosshair icon */}
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <path d="M12 2L4 6V12C4 16.4 7.4 20.5 12 22C16.6 20.5 20 16.4 20 12V6L12 2Z"
        stroke="var(--accent)" strokeWidth="1.8" strokeLinejoin="round" fill="none" />
      <line x1="12" y1="7" x2="12" y2="17" stroke="var(--accent)" strokeWidth="1.2" />
      <line x1="7" y1="12" x2="17" y2="12" stroke="var(--accent)" strokeWidth="1.2" />
    </svg>
  </div>

  {/* Text Block */}
  {!collapsed && (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
      <div style={{
        fontFamily: '"Courier New", Courier, monospace',
        fontWeight: 900,
        fontSize: 13,
        letterSpacing: '0.18em',
        color: 'var(--text-primary)',
        textTransform: 'uppercase',
        lineHeight: 1,
      }}>
        MILITARY
      </div>
      <div style={{
        fontFamily: '"Courier New", Courier, monospace',
        fontWeight: 900,
        fontSize: 13,
        letterSpacing: '0.18em',
        color: 'var(--accent)',
        textTransform: 'uppercase',
        lineHeight: 1,
      }}>
        ASSET
      </div>
      <div style={{
        fontFamily: '"Courier New", Courier, monospace',
        fontSize: 8,
        letterSpacing: '0.22em',
        color: 'var(--text-muted)',
        textTransform: 'uppercase',
        marginTop: 3,
        lineHeight: 1,
      }}>
        ▸ CONTROL SYS v1.0
      </div>
    </div>
  )}
</div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: '12px 8px', display: 'flex', flexDirection: 'column', gap: 2 }}>
          {visibleNav.map(({ to, label, icon, exact }) => (
            <NavLink
              key={to}
              to={to}
              end={exact}
              style={({ isActive }) => ({
                display: 'flex', alignItems: 'center', gap: 10,
                padding: '9px 10px', borderRadius: 'var(--radius)',
                textDecoration: 'none', fontSize: 13, fontWeight: 500,
                color: isActive ? 'var(--accent)' : 'var(--text-secondary)',
                background: isActive ? 'var(--accent-dim)' : 'transparent',
                transition: 'all 0.15s',
                whiteSpace: 'nowrap', overflow: 'hidden',
              })}
            >
              <span style={{ fontSize: 16, flexShrink: 0, width: 20, textAlign: 'center' }}>{icon}</span>
              {!collapsed && <span>{label}</span>}
            </NavLink>
          ))}
        </nav>

        {/* User */}
        <div style={{ borderTop: '1px solid var(--border)', padding: '12px 10px' }}>
          {!collapsed && (
            <div style={{ marginBottom: 10 }}>
              <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user?.name}</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 2 }}>
                <span style={{ width: 6, height: 6, borderRadius: '50%', background: roleColor[user?.role] || '#888', flexShrink: 0 }} />
                <span style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', fontFamily: 'var(--font-display)', fontWeight: 600 }}>{user?.role}</span>
              </div>
              {user?.base && <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{user.base.name}</div>}
            </div>
          )}
          <button onClick={handleLogout} style={{
            width: '100%', padding: '7px 10px', borderRadius: 'var(--radius)',
            background: 'transparent', border: '1px solid var(--border)',
            color: 'var(--text-muted)', fontSize: 12, cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: collapsed ? 'center' : 'flex-start',
            gap: 6, transition: 'all 0.15s',
          }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--danger)'; e.currentTarget.style.color = 'var(--danger)'; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text-muted)'; }}
          >
            <span>⏻</span>
            {!collapsed && 'Logout'}
          </button>
        </div>

        {/* Collapse toggle */}
        <button onClick={() => setCollapsed(c => !c)} style={{
          position: 'absolute', top: 22, right: -12, width: 24, height: 24,
          background: 'var(--bg-secondary)', border: '1px solid var(--border)',
          borderRadius: '50%', color: 'var(--text-muted)', fontSize: 10,
          display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', zIndex: 10,
        }}>
          {collapsed ? '›' : '‹'}
        </button>
      </aside>

      {/* Main content */}
      <main style={{ flex: 1, padding: '28px 32px', overflowY: 'auto', minWidth: 0 }}>
        <Outlet />
      </main>
    </div>
  );
}
