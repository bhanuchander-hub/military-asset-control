import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      await login(form.email, form.password);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const demoLogin = (email, password) => {
    setForm({ email, password });
  };

  const demoCredentials = [
    { role: 'Admin', email: 'admin@military.gov', pw: 'admin123' },
    { role: 'Commander', email: 'commander@military.gov', pw: 'cmd123' },
    { role: 'Logistics', email: 'logistics@military.gov', pw: 'log123' },
  ];

  return (
    <div style={{
      minHeight: '100vh', background: 'var(--bg-primary)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: 20,
    }}>
      <div style={{ width: '100%', maxWidth: 400 }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 40 }}>

  {/* Logo Badge */}
  <div style={{
    width: 64,
    height: 64,
    background: '#1a1a1a',
    border: '2px solid var(--accent)',
    borderRadius: 2,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    margin: '0 auto 20px',
    position: 'relative',
    boxShadow: '3px 3px 0px var(--accent)',
  }}>
    {/* Corner notches */}
    <div style={{
      position: 'absolute', top: 3, left: 3,
      width: 7, height: 7,
      borderTop: '2px solid var(--accent)',
      borderLeft: '2px solid var(--accent)',
    }} />
    <div style={{
      position: 'absolute', top: 3, right: 3,
      width: 7, height: 7,
      borderTop: '2px solid var(--accent)',
      borderRight: '2px solid var(--accent)',
    }} />
    <div style={{
      position: 'absolute', bottom: 3, left: 3,
      width: 7, height: 7,
      borderBottom: '2px solid var(--accent)',
      borderLeft: '2px solid var(--accent)',
    }} />
    <div style={{
      position: 'absolute', bottom: 3, right: 3,
      width: 7, height: 7,
      borderBottom: '2px solid var(--accent)',
      borderRight: '2px solid var(--accent)',
    }} />

    {/* Shield + crosshair icon — slightly larger for login */}
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
      <path
        d="M12 2L4 6V12C4 16.4 7.4 20.5 12 22C16.6 20.5 20 16.4 20 12V6L12 2Z"
        stroke="var(--accent)" strokeWidth="1.8" strokeLinejoin="round" fill="none"
      />
      <line x1="12" y1="7" x2="12" y2="17" stroke="var(--accent)" strokeWidth="1.2" />
      <line x1="7" y1="12" x2="17" y2="12" stroke="var(--accent)" strokeWidth="1.2" />
    </svg>
  </div>

  {/* Title */}
  <h1 style={{
    fontFamily: '"Courier New", Courier, monospace',
    fontSize: 18,
    fontWeight: 900,
    letterSpacing: '0.2em',
    color: 'var(--text-primary)',
    textTransform: 'uppercase',
    lineHeight: 1.4,
    margin: 0,
  }}>
    MILITARY ASSET
    <br />
    <span style={{ color: 'var(--accent)' }}>MANAGEMENT</span>
  </h1>

  {/* Divider */}
  <div style={{
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    margin: '12px auto',
    width: 'fit-content',
  }}>
    <div style={{ width: 32, height: 1, background: 'var(--accent)', opacity: 0.5 }} />
    <div style={{ width: 5, height: 5, background: 'var(--accent)', transform: 'rotate(45deg)' }} />
    <div style={{ width: 32, height: 1, background: 'var(--accent)', opacity: 0.5 }} />
  </div>

  {/* Subtitle */}
  <p style={{
    fontFamily: '"Courier New", Courier, monospace',
    color: 'var(--text-muted)',
    fontSize: 10,
    letterSpacing: '0.25em',
    textTransform: 'uppercase',
    margin: 0,
  }}>
    ▸ SECURE ACCESS PORTAL
  </p>

</div>

        <div className="card" style={{ borderColor: 'var(--border)' }}>
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {error && <div className="error-msg">{error}</div>}
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input
                type="email" required
                value={form.email}
                onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                placeholder="user@military.gov"
                autoComplete="username"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Password</label>
              <input
                type="password" required
                value={form.password}
                onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                placeholder="••••••••"
                autoComplete="current-password"
              />
            </div>
            <button type="submit" className="btn btn-primary" disabled={loading}
              style={{ width: '100%', justifyContent: 'center', padding: '11px', fontFamily: 'var(--font-display)', fontSize: 15, letterSpacing: '0.08em', marginTop: 4 }}>
              {loading ? 'AUTHENTICATING...' : 'ACCESS SYSTEM'}
            </button>
          </form>

          {/* Demo credentials */}
          <div style={{ marginTop: 20, padding: '12px', background: 'var(--bg-input)', borderRadius: 'var(--radius)', border: '1px solid var(--border-light)' }}>
            <p style={{ fontSize: 11, color: 'var(--text-muted)', letterSpacing: '0.06em', fontFamily: 'var(--font-display)', fontWeight: 600, marginBottom: 8 }}>DEMO LOGIN</p>
            <p style={{ fontSize: 10, color: 'var(--text-secondary)', marginBottom: 12, lineHeight: 1.4 }}>
              First time here? <span style={{ color: 'var(--accent)', fontWeight: 600 }}>Click here</span> to login with demo credentials:
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {demoCredentials.map(c => (
                <button
                  key={c.role}
                  type="button"
                  onClick={() => demoLogin(c.email, c.pw)}
                  style={{
                    padding: '8px 12px',
                    background: 'var(--bg-primary)',
                    border: '1px solid var(--accent)',
                    borderRadius: 'var(--radius)',
                    color: 'var(--accent)',
                    cursor: 'pointer',
                    fontFamily: 'var(--font-display)',
                    fontSize: 11,
                    fontWeight: 600,
                    letterSpacing: '0.05em',
                    transition: 'all 0.2s',
                    textAlign: 'left',
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.background = 'var(--accent)';
                    e.target.style.color = 'var(--bg-primary)';
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.background = 'var(--bg-primary)';
                    e.target.style.color = 'var(--accent)';
                  }}
                >
                  [{c.role.toUpperCase()}] {c.email}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
