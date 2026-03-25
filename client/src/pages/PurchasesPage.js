import React, { useEffect, useState } from 'react';
import api from '../api';
import { useAuth } from '../context/AuthContext';

export default function PurchasesPage() {
  const { user } = useAuth();
  const [purchases, setPurchases] = useState([]);
  const [assets, setAssets] = useState([]);
  const [bases, setBases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ asset: '', base: '', quantity: 1, supplier: '', invoiceNumber: '', unitCost: '' });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const fetchPurchases = async () => {
    setLoading(true);
    const { data } = await api.get('/purchases');
    setPurchases(data);
    setLoading(false);
  };

  useEffect(() => { fetchPurchases(); }, []);
  useEffect(() => {
    api.get('/assets').then(r => setAssets(r.data));
    api.get('/bases').then(r => setBases(r.data));
  }, []);

  const handleSubmit = async () => {
    setSaving(true); setError('');
    try {
      await api.post('/purchases', form);
      setShowModal(false);
      fetchPurchases();
    } catch (err) {
      setError(err.response?.data?.message || 'Error creating purchase');
    } finally { setSaving(false); }
  };

  const totalSpend = purchases.reduce((sum, p) => sum + (p.totalCost || 0), 0);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Purchases</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: 12, marginTop: 2 }}>
            Total spend: <span style={{ color: 'var(--accent)', fontFamily: 'var(--font-mono)' }}>${totalSpend.toLocaleString()}</span>
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => {
          setForm({ asset: '', base: user?.base?._id || '', quantity: 1, supplier: '', invoiceNumber: '', unitCost: '' });
          setError(''); setShowModal(true);
        }}>+ Record Purchase</button>
      </div>

      <div className="card" style={{ padding: 0 }}>
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Asset</th>
                <th>Base</th>
                <th>Qty</th>
                <th>Unit Cost</th>
                <th>Total</th>
                <th>Supplier</th>
                <th>Invoice</th>
                <th>Recorded By</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={9} style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>Loading...</td></tr>
              ) : purchases.length === 0 ? (
                <tr><td colSpan={9}><div className="empty-state">No purchases recorded</div></td></tr>
              ) : purchases.map(p => (
                <tr key={p._id}>
                  <td>
                    <div style={{ fontWeight: 500 }}>{p.asset?.name}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{p.asset?.type}</div>
                  </td>
                  <td><span className="mono">{p.base?.code}</span></td>
                  <td style={{ fontFamily: 'var(--font-mono)' }}>{p.quantity.toLocaleString()} {p.asset?.unit}s</td>
                  <td style={{ fontFamily: 'var(--font-mono)' }}>{p.unitCost ? `$${p.unitCost.toLocaleString()}` : '—'}</td>
                  <td style={{ fontFamily: 'var(--font-mono)', color: 'var(--accent)' }}>{p.totalCost ? `$${p.totalCost.toLocaleString()}` : '—'}</td>
                  <td style={{ fontSize: 13 }}>{p.supplier || '—'}</td>
                  <td style={{ fontSize: 12, fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>{p.invoiceNumber || '—'}</td>
                  <td style={{ fontSize: 13 }}>{p.purchasedBy?.name}</td>
                  <td style={{ fontSize: 12, color: 'var(--text-muted)' }}>{new Date(p.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2 className="modal-title">Record Purchase</h2>
            {error && <div className="error-msg" style={{ marginBottom: 14 }}>{error}</div>}
            <div className="form-grid">
              <div className="form-group span-2">
                <label className="form-label">Asset</label>
                <select value={form.asset} onChange={e => setForm(f => ({ ...f, asset: e.target.value }))}>
                  <option value="">Select asset</option>
                  {assets.map(a => <option key={a._id} value={a._id}>{a.name} ({a.base?.code})</option>)}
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
                <input type="number" min="1" value={form.quantity} onChange={e => setForm(f => ({ ...f, quantity: parseInt(e.target.value) || 1 }))} />
              </div>
              <div className="form-group">
                <label className="form-label">Unit Cost ($)</label>
                <input type="number" min="0" step="0.01" value={form.unitCost} onChange={e => setForm(f => ({ ...f, unitCost: e.target.value }))} placeholder="0.00" />
              </div>
              <div className="form-group">
                <label className="form-label">Supplier</label>
                <input value={form.supplier} onChange={e => setForm(f => ({ ...f, supplier: e.target.value }))} />
              </div>
              <div className="form-group span-2">
                <label className="form-label">Invoice Number</label>
                <input value={form.invoiceNumber} onChange={e => setForm(f => ({ ...f, invoiceNumber: e.target.value }))} />
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 20 }}>
              <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSubmit} disabled={saving}>{saving ? 'Saving...' : 'Record Purchase'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
