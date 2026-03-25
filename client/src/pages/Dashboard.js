import React, { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import api from '../api';
import { useAuth } from '../context/AuthContext';

const TYPE_COLORS = {
  vehicle: '#4a9eff',
  weapon: '#f85149',
  ammunition: '#d29922',
  equipment: '#3fb950',
  other: '#8b949e',
};

export default function Dashboard() {
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [recentTransfers, setRecentTransfers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/assets/summary'),
      api.get('/transfers?status=pending'),
    ]).then(([s, t]) => {
      setSummary(s.data);
      setRecentTransfers(t.data.slice(0, 5));
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return <div style={{ color: 'var(--text-muted)', padding: 20 }}>Loading...</div>;

  const totalQty = summary?.byType?.reduce((a, b) => a + b.total, 0) || 0;
  const totalAssigned = summary?.byType?.reduce((a, b) => a + b.assigned, 0) || 0;
  const utilRate = totalQty > 0 ? Math.round((totalAssigned / totalQty) * 100) : 0;

  const chartData = (summary?.byType || []).map(d => ({
    name: d._id.charAt(0).toUpperCase() + d._id.slice(1),
    total: d.total,
    available: d.total - d.assigned,
    assigned: d.assigned,
  }));

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Command Overview</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 2 }}>
            {user?.base ? `${user.base.name} — ${user.base.code}` : 'All Bases'}
          </p>
        </div>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-muted)' }}>
          {new Date().toLocaleString('en-US', { dateStyle: 'full', timeStyle: 'short' })}
        </div>
      </div>

      {/* Stat cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 14, marginBottom: 28 }}>
        <div className="stat-card">
          <div className="stat-label">Total Asset Types</div>
          <div className="stat-value">{summary?.totalAssets || 0}</div>
          <div className="stat-sub">Across all categories</div>
        </div>
        <div className="stat-card" style={{ borderColor: 'rgba(74,158,255,0.3)' }}>
          <div className="stat-label">Total Units</div>
          <div className="stat-value" style={{ color: 'var(--accent)' }}>{totalQty.toLocaleString()}</div>
          <div className="stat-sub">All assets combined</div>
        </div>
        <div className="stat-card" style={{ borderColor: 'rgba(210,153,34,0.3)' }}>
          <div className="stat-label">Assigned</div>
          <div className="stat-value" style={{ color: 'var(--warning)' }}>{totalAssigned.toLocaleString()}</div>
          <div className="stat-sub">{utilRate}% utilization rate</div>
        </div>
        <div className="stat-card" style={{ borderColor: 'rgba(248,81,73,0.3)' }}>
          <div className="stat-label">Pending Transfers</div>
          <div className="stat-value" style={{ color: recentTransfers.length > 0 ? 'var(--danger)' : 'var(--success)' }}>
            {recentTransfers.length}
          </div>
          <div className="stat-sub">Awaiting approval</div>
        </div>
        <div className="stat-card" style={{ borderColor: 'rgba(248,81,73,0.3)' }}>
          <div className="stat-label">Low Stock Alerts</div>
          <div className="stat-value" style={{ color: summary?.lowStock?.length > 0 ? 'var(--danger)' : 'var(--success)' }}>
            {summary?.lowStock?.length || 0}
          </div>
          <div className="stat-sub">Assets ≤ 5 units</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        {/* Bar chart */}
        <div className="card">
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 14, letterSpacing: '0.08em', marginBottom: 20, color: 'var(--text-secondary)' }}>
            ASSET INVENTORY BY TYPE
          </h3>
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={chartData} margin={{ left: -10 }}>
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#8b949e', fontFamily: 'var(--font-display)' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#8b949e' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ background: '#161b22', border: '1px solid #2a3140', borderRadius: 6, fontSize: 12 }}
                  labelStyle={{ color: '#e6edf3', fontFamily: 'var(--font-display)' }}
                  itemStyle={{ color: '#8b949e' }}
                />
                <Bar dataKey="available" name="Available" radius={[3, 3, 0, 0]}>
                  {chartData.map((entry, i) => (
                    <Cell key={i} fill={TYPE_COLORS[entry.name.toLowerCase()] || '#8b949e'} opacity={0.8} />
                  ))}
                </Bar>
                <Bar dataKey="assigned" name="Assigned" fill="#2a3140" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="empty-state">No asset data</div>
          )}
        </div>

        {/* Pending transfers */}
        <div className="card">
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 14, letterSpacing: '0.08em', marginBottom: 16, color: 'var(--text-secondary)' }}>
            PENDING TRANSFERS
          </h3>
          {recentTransfers.length === 0 ? (
            <div className="empty-state">No pending transfers</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {recentTransfers.map(t => (
                <div key={t._id} style={{
                  padding: '10px 12px', background: 'var(--bg-input)',
                  borderRadius: 'var(--radius)', border: '1px solid var(--border-light)',
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10,
                }}>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-primary)' }}>
                      {t.asset?.name}
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
                      {t.fromBase?.code} → {t.toBase?.code} · qty {t.quantity}
                    </div>
                  </div>
                  <span className="badge badge-warning">Pending</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Low stock alerts */}
        {summary?.lowStock?.length > 0 && (
          <div className="card" style={{ gridColumn: 'span 2', borderColor: 'rgba(248,81,73,0.3)' }}>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 14, letterSpacing: '0.08em', marginBottom: 16, color: 'var(--danger)' }}>
              ⚠ LOW STOCK ALERTS
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 10 }}>
              {summary.lowStock.map(a => (
                <div key={a._id} style={{
                  padding: '10px 12px', background: 'var(--danger-dim)',
                  borderRadius: 'var(--radius)', border: '1px solid rgba(248,81,73,0.3)',
                }}>
                  <div style={{ fontSize: 13, fontWeight: 500 }}>{a.name}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{a.base?.name}</div>
                  <div style={{ fontSize: 18, fontFamily: 'var(--font-display)', fontWeight: 700, color: 'var(--danger)', marginTop: 4 }}>
                    {a.quantity} <span style={{ fontSize: 11, fontWeight: 400 }}>{a.unit}s left</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
