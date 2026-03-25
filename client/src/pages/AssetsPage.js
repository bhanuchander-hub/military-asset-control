import React, { useEffect, useState } from 'react';
import api from '../api';
import { useAuth } from '../context/AuthContext';

const TYPES = ['vehicle', 'weapon', 'ammunition', 'equipment', 'other'];
const STATUSES = ['available', 'assigned', 'maintenance', 'decommissioned'];

const typeBadge = (type) => {
  const map = { vehicle: 'badge-info', weapon: 'badge-danger', ammunition: 'badge-warning', equipment: 'badge-success', other: 'badge-muted' };
  return map[type] || 'badge-muted';
};

export default function AssetsPage() {
  const { user } = useAuth();
  const canManage = ['admin', 'logistics'].includes(user?.role);

  const [assets, setAssets] = useState([]);
  const [bases, setBases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ type: '', base: '' });
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', type: 'vehicle', base: '', quantity: 0, unit: 'unit', description: '', serialNumber: '' });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const fetchAssets = async () => {
    setLoading(true);
    const params = {};
    if (filters.type) params.type = filters.type;
    if (filters.base) params.base = filters.base;
    const { data } = await api.get('/assets', { params });
    setAssets(data);
    setLoading(false);
  };

  useEffect(() => { fetchAssets(); }, [filters]);
  useEffect(() => { api.get('/bases').then(r => setBases(r.data)); }, []);

  const openCreate = () => {
    setEditing(null);
    setForm({ name: '', type: 'vehicle', base: user?.base?._id || '', quantity: 0, unit: 'unit', description: '', serialNumber: '' });
    setError(''); setShowModal(true);
  };

  const openEdit = (a) => {
    setEditing(a);
    setForm({ name: a.name, type: a.type, base: a.base?._id || a.base, quantity: a.quantity, unit: a.unit, description: a.description || '', serialNumber: a.serialNumber || '' });
    setError(''); setShowModal(true);
  };

  const handleSave = async () => {
    setSaving(true); setError('');
    try {
      if (editing) await api.put(`/assets/${editing._id}`, form);
      else await api.post('/assets', form);
      setShowModal(false);
      fetchAssets();
    } catch (err) {
      setError(err.response?.data?.message || 'Error saving asset');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this asset?')) return;
    await api.delete(`/assets/${id}`);
    fetchAssets();
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Assets</h1>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
          <div className="filters">
            <select value={filters.type} onChange={e => setFilters(f => ({ ...f, type: e.target.value }))}>
              <option value="">All Types</option>
              {TYPES.map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
            </select>
            {user?.role === 'admin' && (
              <select value={filters.base} onChange={e => setFilters(f => ({ ...f, base: e.target.value }))}>
                <option value="">All Bases</option>
                {bases.map(b => <option key={b._id} value={b._id}>{b.name}</option>)}
              </select>
            )}
          </div>
          {canManage && <button className="btn btn-primary" onClick={openCreate}>+ New Asset</button>}
        </div>
      </div>

      <div className="card" style={{ padding: 0 }}>
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Type</th>
                <th>Base</th>
                <th>Total</th>
                <th>Assigned</th>
                <th>Available</th>
                <th>Status</th>
                {canManage && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={8} style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>Loading...</td></tr>
              ) : assets.length === 0 ? (
                <tr><td colSpan={8}><div className="empty-state">No assets found</div></td></tr>
              ) : assets.map(a => (
                <tr key={a._id}>
                  <td>
                    <div style={{ fontWeight: 500 }}>{a.name}</div>
                    {a.serialNumber && <div className="mono">SN: {a.serialNumber}</div>}
                  </td>
                  <td><span className={`badge ${typeBadge(a.type)}`}>{a.type}</span></td>
                  <td>
                    <span style={{ fontSize: 13 }}>{a.base?.name}</span>
                    <span style={{ marginLeft: 6, fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>{a.base?.code}</span>
                  </td>
                  <td style={{ fontFamily: 'var(--font-mono)' }}>{a.quantity.toLocaleString()} {a.unit}s</td>
                  <td style={{ fontFamily: 'var(--font-mono)', color: 'var(--warning)' }}>{a.assignedQuantity.toLocaleString()}</td>
                  <td style={{ fontFamily: 'var(--font-mono)', color: 'var(--success)' }}>{a.availableQuantity?.toLocaleString()}</td>
                  <td><span className={`badge ${a.status === 'available' ? 'badge-success' : a.status === 'assigned' ? 'badge-warning' : 'badge-muted'}`}>{a.status}</span></td>
                  {canManage && (
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn btn-secondary btn-sm" onClick={() => openEdit(a)}>Edit</button>
                        {user?.role === 'admin' && <button className="btn btn-danger btn-sm" onClick={() => handleDelete(a._id)}>Del</button>}
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2 className="modal-title">{editing ? 'Edit Asset' : 'New Asset'}</h2>
            {error && <div className="error-msg" style={{ marginBottom: 14 }}>{error}</div>}
            <div className="form-grid">
              <div className="form-group span-2">
                <label className="form-label">Asset Name</label>
                <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="e.g. M4 Carbine" />
              </div>
              <div className="form-group">
                <label className="form-label">Type</label>
                <select value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}>
                  {TYPES.map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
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
                <label className="form-label">Quantity</label>
                <input type="number" min="0" value={form.quantity} onChange={e => setForm(f => ({ ...f, quantity: parseInt(e.target.value) || 0 }))} />
              </div>
              <div className="form-group">
                <label className="form-label">Unit</label>
                <input value={form.unit} onChange={e => setForm(f => ({ ...f, unit: e.target.value }))} placeholder="unit / round / etc." />
              </div>
              <div className="form-group">
                <label className="form-label">Serial Number (optional)</label>
                <input value={form.serialNumber} onChange={e => setForm(f => ({ ...f, serialNumber: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <input value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 20 }}>
              <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSave} disabled={saving}>{saving ? 'Saving...' : 'Save Asset'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
