import React, { useEffect, useState } from 'react';
import api from '../api';
import { useAuth } from '../context/AuthContext';

const statusBadge = { pending: 'badge-warning', approved: 'badge-info', completed: 'badge-success', rejected: 'badge-danger' };

export default function TransfersPage() {
  const { user } = useAuth();
  const canApprove = ['admin', 'commander'].includes(user?.role);
  const canRequest = ['admin', 'logistics', 'commander'].includes(user?.role);

  const [transfers, setTransfers] = useState([]);
  const [assets, setAssets] = useState([]);
  const [bases, setBases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ asset: '', fromBase: '', toBase: '', quantity: 1, reason: '' });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const fetchTransfers = async () => {
    setLoading(true);
    const params = filterStatus ? { status: filterStatus } : {};
    const { data } = await api.get('/transfers', { params });
    setTransfers(data);
    setLoading(false);
  };

  useEffect(() => { fetchTransfers(); }, [filterStatus]);
  useEffect(() => {
    api.get('/assets').then(r => setAssets(r.data));
    api.get('/bases').then(r => setBases(r.data));
  }, []);

  const handleSubmit = async () => {
    setSaving(true); setError('');
    try {
      await api.post('/transfers', form);
      setShowModal(false);
      fetchTransfers();
    } catch (err) {
      setError(err.response?.data?.message || 'Error creating transfer');
    } finally { setSaving(false); }
  };

  const handleApprove = async (id) => {
    await api.put(`/transfers/${id}/approve`);
    fetchTransfers();
  };

  const handleReject = async (id) => {
    const notes = window.prompt('Reason for rejection (optional):') || '';
    await api.put(`/transfers/${id}/reject`, { notes });
    fetchTransfers();
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Transfers</h1>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <select style={{ width: 160 }} value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
            <option value="">All Status</option>
            {['pending','approved','completed','rejected'].map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
          </select>
          {canRequest && <button className="btn btn-primary" onClick={() => { setForm({ asset: '', fromBase: user?.base?._id || '', toBase: '', quantity: 1, reason: '' }); setError(''); setShowModal(true); }}>+ Request Transfer</button>}
        </div>
      </div>

      <div className="card" style={{ padding: 0 }}>
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Asset</th>
                <th>From</th>
                <th>To</th>
                <th>Qty</th>
                <th>Status</th>
                <th>Requested By</th>
                <th>Date</th>
                {canApprove && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={8} style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>Loading...</td></tr>
              ) : transfers.length === 0 ? (
                <tr><td colSpan={8}><div className="empty-state">No transfers found</div></td></tr>
              ) : transfers.map(t => (
                <tr key={t._id}>
                  <td>
                    <div style={{ fontWeight: 500 }}>{t.asset?.name}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{t.asset?.type}</div>
                  </td>
                  <td><span className="mono">{t.fromBase?.code}</span></td>
                  <td><span className="mono">{t.toBase?.code}</span></td>
                  <td style={{ fontFamily: 'var(--font-mono)' }}>{t.quantity}</td>
                  <td><span className={`badge ${statusBadge[t.status] || 'badge-muted'}`}>{t.status}</span></td>
                  <td>
                    <div style={{ fontSize: 13 }}>{t.requestedBy?.name}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{t.requestedBy?.role}</div>
                  </td>
                  <td style={{ fontSize: 12, color: 'var(--text-muted)' }}>{new Date(t.createdAt).toLocaleDateString()}</td>
                  {canApprove && (
                    <td>
                      {t.status === 'pending' && (
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button className="btn btn-success btn-sm" onClick={() => handleApprove(t._id)}>Approve</button>
                          <button className="btn btn-danger btn-sm" onClick={() => handleReject(t._id)}>Reject</button>
                        </div>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2 className="modal-title">Request Transfer</h2>
            {error && <div className="error-msg" style={{ marginBottom: 14 }}>{error}</div>}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="form-group">
                <label className="form-label">Asset</label>
                <select value={form.asset} onChange={e => setForm(f => ({ ...f, asset: e.target.value }))}>
                  <option value="">Select asset</option>
                  {assets.map(a => <option key={a._id} value={a._id}>{a.name} ({a.base?.code}) — {a.availableQuantity} avail</option>)}
                </select>
              </div>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">From Base</label>
                  <select value={form.fromBase} onChange={e => setForm(f => ({ ...f, fromBase: e.target.value }))}>
                    <option value="">Select</option>
                    {bases.map(b => <option key={b._id} value={b._id}>{b.name}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">To Base</label>
                  <select value={form.toBase} onChange={e => setForm(f => ({ ...f, toBase: e.target.value }))}>
                    <option value="">Select</option>
                    {bases.filter(b => b._id !== form.fromBase).map(b => <option key={b._id} value={b._id}>{b.name}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Quantity</label>
                <input type="number" min="1" value={form.quantity} onChange={e => setForm(f => ({ ...f, quantity: parseInt(e.target.value) || 1 }))} />
              </div>
              <div className="form-group">
                <label className="form-label">Reason</label>
                <textarea rows={3} value={form.reason} onChange={e => setForm(f => ({ ...f, reason: e.target.value }))} style={{ resize: 'vertical' }} />
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 20 }}>
              <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSubmit} disabled={saving}>{saving ? 'Submitting...' : 'Submit Request'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
