import React, { useEffect, useState } from 'react';
import api from '../api';

const ACTION_BADGE = {
  login: 'badge-info', logout: 'badge-muted',
  asset_created: 'badge-success', asset_updated: 'badge-info', asset_deleted: 'badge-danger',
  transfer_requested: 'badge-warning', transfer_approved: 'badge-success', transfer_rejected: 'badge-danger', transfer_completed: 'badge-success',
  assignment_created: 'badge-success', assignment_returned: 'badge-muted', expenditure_recorded: 'badge-danger',
  purchase_created: 'badge-info',
  user_created: 'badge-success', user_updated: 'badge-info',
  base_created: 'badge-success', base_updated: 'badge-info',
};

export default function AuditPage() {
  const [logs, setLogs] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [filterAction, setFilterAction] = useState('');

  const fetchLogs = async () => {
    setLoading(true);
    const params = { page, limit: 50 };
    if (filterAction) params.action = filterAction;
    const { data } = await api.get('/audit', { params });
    setLogs(data.logs);
    setTotal(data.total);
    setPages(data.pages);
    setLoading(false);
  };

  useEffect(() => { fetchLogs(); }, [page, filterAction]);

  const ACTIONS = [
    'login','logout','asset_created','asset_updated','asset_deleted',
    'transfer_requested','transfer_approved','transfer_rejected','transfer_completed',
    'assignment_created','assignment_returned','expenditure_recorded',
    'purchase_created','user_created','user_updated','user_deleted',
    'base_created','base_updated','base_deleted',
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Audit Log</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: 12, marginTop: 2 }}>{total.toLocaleString()} total entries</p>
        </div>
        <select style={{ width: 220 }} value={filterAction} onChange={e => { setFilterAction(e.target.value); setPage(1); }}>
          <option value="">All Actions</option>
          {ACTIONS.map(a => <option key={a} value={a}>{a.replace(/_/g, ' ')}</option>)}
        </select>
      </div>

      <div className="card" style={{ padding: 0 }}>
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Timestamp</th>
                <th>User</th>
                <th>Role</th>
                <th>Action</th>
                <th>Resource</th>
                <th>Base</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={7} style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>Loading...</td></tr>
              ) : logs.length === 0 ? (
                <tr><td colSpan={7}><div className="empty-state">No audit logs found</div></td></tr>
              ) : logs.map(log => (
                <tr key={log._id}>
                  <td style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                    {new Date(log.createdAt).toLocaleString()}
                  </td>
                  <td style={{ fontSize: 13, fontWeight: 500 }}>{log.user?.name || '—'}</td>
                  <td>
                    {log.user?.role && (
                      <span className="badge badge-muted">{log.user.role}</span>
                    )}
                  </td>
                  <td>
                    <span className={`badge ${ACTION_BADGE[log.action] || 'badge-muted'}`} style={{ fontSize: 10 }}>
                      {log.action?.replace(/_/g, ' ')}
                    </span>
                  </td>
                  <td style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{log.resource || '—'}</td>
                  <td style={{ fontSize: 12 }}>{log.base?.code || '—'}</td>
                  <td style={{ fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {log.details ? JSON.stringify(log.details) : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {pages > 1 && (
          <div style={{ padding: '12px 16px', borderTop: '1px solid var(--border)', display: 'flex', gap: 8, alignItems: 'center', justifyContent: 'flex-end' }}>
            <button className="btn btn-secondary btn-sm" disabled={page === 1} onClick={() => setPage(p => p - 1)}>← Prev</button>
            <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>Page {page} of {pages}</span>
            <button className="btn btn-secondary btn-sm" disabled={page === pages} onClick={() => setPage(p => p + 1)}>Next →</button>
          </div>
        )}
      </div>
    </div>
  );
}
