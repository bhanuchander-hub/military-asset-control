import React, { useEffect, useState } from 'react';
import api from '../api';
import { useAuth } from '../context/AuthContext';

const statusBadge = { active: 'badge-success', returned: 'badge-muted', expended: 'badge-danger' };

export default function AssignmentsPage() {
  const { user } = useAuth();
  const canManage = ['admin', 'logistics'].includes(user?.role);

  const [assignments, setAssignments] = useState([]);
  const [assets, setAssets] = useState([]);
  const [bases, setBases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('active');
  const [showModal, setShowModal] = useState(false);
  const [showExpend, setShowExpend] = useState(null);
  const [form, setForm] = useState({ asset: '', base: '', assignedTo: '', quantity: 1, purpose: '', notes: '' });
  const [expendQty, setExpendQty] = useState(1);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const fetchAssignments = async () => {
    setLoading(true);
    const params = filterStatus ? { status: filterStatus } : {};
    const { data } = await api.get('/assignments', { params });
    setAssignments(data);
    setLoading(false);
  };

  useEffect(() => { fetchAssignments(); }, [filterStatus]);
  useEffect(() => {
    api.get('/assets').then(r => setAssets(r.data));
    api.get('/bases').then(r => setBases(r.data));
  }, []);

  const handleSubmit = async () => {
    setSaving(true); setError('');
    try {
      await api.post('/assignments', form);
      setShowModal(false);
      fetchAssignments();
    } catch (err) {
      setError(err.response?.data?.message || 'Error creating assignment');
    } finally { setSaving(false); }
  };

  const handleReturn = async (id) => {
    await api.put(`/assignments/${id}/return`);
    fetchAssignments();
  };

  const handleExpend = async () => {
    setSaving(true);
    try {
      await api.put(`/assignments/${showExpend._id}/expend`, { quantityExpended: expendQty });
      setShowExpend(null);
      setExpendQty(1);
      fetchAssignments();
    } catch (err) {
      alert(err.response?.data?.message || 'Error');
    } finally { setSaving(false); }
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Assignments & Expenditures</h1>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <select style={{ width: 140 }} value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
            <option value="">All</option>
            {['active','returned','expended'].map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
          </select>
          {canManage && (
            <button className="btn btn-primary" onClick={() => {
              setForm({ asset: '', base: user?.base?._id || '', assignedTo: '', quantity: 1, purpose: '', notes: '' });
              setError(''); setShowModal(true);
            }}>+ New Assignment</button>
          )}
        </div>
      </div>

      <div className="card" style={{ padding: 0 }}>
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Asset</th>
                <th>Assigned To</th>
                <th>Base</th>
                <th>Qty</th>
                <th>Expended</th>
                <th>Purpose</th>
                <th>Status</th>
                <th>Date</th>
                {canManage && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={9} style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>Loading...</td></tr>
              ) : assignments.length === 0 ? (
                <tr><td colSpan={9}><div className="empty-state">No assignments found</div></td></tr>
              ) : assignments.map(a => (
                <tr key={a._id}>
                  <td>
                    <div style={{ fontWeight: 500 }}>{a.asset?.name}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{a.asset?.type}</div>
                  </td>
                  <td style={{ fontSize: 13 }}>{a.assignedTo}</td>
                  <td><span className="mono">{a.base?.code}</span></td>
                  <td style={{ fontFamily: 'var(--font-mono)' }}>{a.quantity}</td>
                  <td style={{ fontFamily: 'var(--font-mono)', color: a.quantityExpended > 0 ? 'var(--danger)' : 'var(--text-muted)' }}>
                    {a.quantityExpended}
                  </td>
                  <td style={{ fontSize: 12, color: 'var(--text-secondary)', maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {a.purpose || '—'}
                  </td>
                  <td><span className={`badge ${statusBadge[a.status] || 'badge-muted'}`}>{a.status}</span></td>
                  <td style={{ fontSize: 12, color: 'var(--text-muted)' }}>{new Date(a.createdAt).toLocaleDateString()}</td>
                  {canManage && (
                    <td>
                      {a.status === 'active' && (
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button className="btn btn-secondary btn-sm" onClick={() => handleReturn(a._id)}>Return</button>
                          <button className="btn btn-danger btn-sm" onClick={() => { setShowExpend(a); setExpendQty(1); }}>Expend</button>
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

      {/* Create Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2 className="modal-title">New Assignment</h2>
            {error && <div className="error-msg" style={{ marginBottom: 14 }}>{error}</div>}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="form-group">
                <label className="form-label">Asset</label>
                <select value={form.asset} onChange={e => setForm(f => ({ ...f, asset: e.target.value }))}>
                  <option value="">Select asset</option>
                  {assets.map(a => <option key={a._id} value={a._id}>{a.name} ({a.base?.code}) — {a.availableQuantity} avail</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Base</label>
                <select value={form.base} onChange={e => setForm(f => ({ ...f, base: e.target.value }))}>
                  <option value="">Select base</option>
                  {bases.map(b => <option key={b._id} value={b._id}>{b.name}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Assigned To (Person / Unit)</label>
                <input value={form.assignedTo} onChange={e => setForm(f => ({ ...f, assignedTo: e.target.value }))} placeholder="e.g. 3rd Infantry Unit" />
              </div>
              <div className="form-group">
                <label className="form-label">Quantity</label>
                <input type="number" min="1" value={form.quantity} onChange={e => setForm(f => ({ ...f, quantity: parseInt(e.target.value) || 1 }))} />
              </div>
              <div className="form-group">
                <label className="form-label">Purpose</label>
                <input value={form.purpose} onChange={e => setForm(f => ({ ...f, purpose: e.target.value }))} placeholder="Training / Patrol / etc." />
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 20 }}>
              <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSubmit} disabled={saving}>{saving ? 'Saving...' : 'Assign'}</button>
            </div>
          </div>
        </div>
      )}

      {/* Expend Modal */}
      {showExpend && (
        <div className="modal-overlay" onClick={() => setShowExpend(null)}>
          <div className="modal" style={{ maxWidth: 380 }} onClick={e => e.stopPropagation()}>
            <h2 className="modal-title">Record Expenditure</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: 13, marginBottom: 16 }}>
              Asset: <strong>{showExpend.asset?.name}</strong> · Remaining: {showExpend.quantity - showExpend.quantityExpended}
            </p>
            <div className="form-group">
              <label className="form-label">Quantity Expended</label>
              <input 
                type="number" 
                min="1" 
                max={showExpend.quantity - showExpend.quantityExpended}
                value={expendQty} 
                onChange={e => {
                  const val = e.target.value === '' ? 1 : parseInt(e.target.value, 10);
                  const maxVal = showExpend.quantity - showExpend.quantityExpended;
                  setExpendQty(Math.min(Math.max(val, 1), maxVal));
                }} 
              />
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 20 }}>
              <button className="btn btn-secondary" onClick={() => setShowExpend(null)}>Cancel</button>
              <button className="btn btn-danger" onClick={handleExpend} disabled={saving}>{saving ? '...' : 'Record Expenditure'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
