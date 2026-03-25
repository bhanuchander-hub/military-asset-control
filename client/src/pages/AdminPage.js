import React, { useEffect, useState } from 'react';
import api from '../api';

export default function AdminPage() {
  const [tab, setTab] = useState('users');
  const [users, setUsers] = useState([]);
  const [bases, setBases] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // User Creation Form
  const [showUserModal, setShowUserModal] = useState(false);
  const [userForm, setUserForm] = useState({ name: '', email: '', password: '', role: 'logistics', base: '' });
  const [userError, setUserError] = useState('');
  const [userSaving, setUserSaving] = useState(false);

  // Base Creation Form
  const [showBaseModal, setShowBaseModal] = useState(false);
  const [baseForm, setBaseForm] = useState({ name: '', location: '', code: '' });
  const [baseError, setBaseError] = useState('');
  const [baseSaving, setBaseSaving] = useState(false);

  // Fetch users and bases
  const fetchUsers = async () => {
    try {
      const { data } = await api.get('/auth/users');
      setUsers(data);
    } catch (err) {
      console.error('Error fetching users:', err);
    }
  };

  const fetchBases = async () => {
    try {
      const { data } = await api.get('/bases');
      setBases(data);
    } catch (err) {
      console.error('Error fetching bases:', err);
    }
  };

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      await Promise.all([fetchUsers(), fetchBases()]);
      setLoading(false);
    };
    loadData();
  }, []);

  // Create User
  const handleUserSubmit = async () => {
    setUserError('');
    if (!userForm.name || !userForm.email || !userForm.password) {
      setUserError('Name, email, and password are required');
      return;
    }
    if (userForm.role !== 'admin' && !userForm.base) {
      setUserError('Base is required for non-admin users');
      return;
    }

    setUserSaving(true);
    try {
      await api.post('/auth/register', userForm);
      setShowUserModal(false);
      setUserForm({ name: '', email: '', password: '', role: 'logistics', base: '' });
      fetchUsers();
    } catch (err) {
      setUserError(err.response?.data?.message || 'Error creating user');
    } finally {
      setUserSaving(false);
    }
  };

  // Delete User
  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Delete this user? This cannot be undone.')) return;
    try {
      await api.delete(`/auth/users/${userId}`);
      fetchUsers();
    } catch (err) {
      alert(err.response?.data?.message || 'Error deleting user');
    }
  };

  // Create Base
  const handleBaseSubmit = async () => {
    setBaseError('');
    if (!baseForm.name || !baseForm.code || !baseForm.location) {
      setBaseError('Name, code, and location are required');
      return;
    }

    setBaseSaving(true);
    try {
      await api.post('/bases', baseForm);
      setShowBaseModal(false);
      setBaseForm({ name: '', location: '', code: '' });
      fetchBases();
    } catch (err) {
      setBaseError(err.response?.data?.message || 'Error creating base');
    } finally {
      setBaseSaving(false);
    }
  };

  // Delete Base
  const handleDeleteBase = async (baseId) => {
    if (!window.confirm('Delete this base? This cannot be undone.')) return;
    try {
      await api.delete(`/bases/${baseId}`);
      fetchBases();
    } catch (err) {
      alert(err.response?.data?.message || 'Error deleting base');
    }
  };

  const roleColor = { admin: '#f85149', commander: '#d29922', logistics: '#3fb950' };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">System Administration</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: 12, marginTop: 2 }}>
          Manage users, roles, and military bases
        </p>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 24, borderBottom: '1px solid var(--border)', paddingBottom: 12 }}>
        <button
          onClick={() => setTab('users')}
          style={{
            padding: '8px 16px',
            borderBottom: tab === 'users' ? '2px solid var(--accent)' : 'none',
            background: 'none',
            border: 'none',
            color: tab === 'users' ? 'var(--accent)' : 'var(--text-secondary)',
            cursor: 'pointer',
            fontSize: 14,
            fontWeight: 500,
            transition: 'all 0.15s',
          }}
        >
          Users & Roles
        </button>
        <button
          onClick={() => setTab('bases')}
          style={{
            padding: '8px 16px',
            borderBottom: tab === 'bases' ? '2px solid var(--accent)' : 'none',
            background: 'none',
            border: 'none',
            color: tab === 'bases' ? 'var(--accent)' : 'var(--text-secondary)',
            cursor: 'pointer',
            fontSize: 14,
            fontWeight: 500,
            transition: 'all 0.15s',
          }}
        >
          Military Bases
        </button>
      </div>

      {loading ? (
        <div style={{ color: 'var(--text-muted)', padding: 40, textAlign: 'center' }}>Loading...</div>
      ) : tab === 'users' ? (
        <>
          <div style={{ marginBottom: 20 }}>
            <button className="btn btn-primary" onClick={() => setShowUserModal(true)}>
              + Add User
            </button>
          </div>

          <div className="card" style={{ padding: 0 }}>
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Base</th>
                    <th>Status</th>
                    <th>Created</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.length === 0 ? (
                    <tr>
                      <td colSpan={7}>
                        <div className="empty-state">No users found</div>
                      </td>
                    </tr>
                  ) : (
                    users.map(u => (
                      <tr key={u._id}>
                        <td style={{ fontWeight: 500 }}>{u.name}</td>
                        <td style={{ fontSize: 12, fontFamily: 'var(--font-mono)' }}>{u.email}</td>
                        <td>
                          <span
                            className="badge badge-muted"
                            style={{ background: `${roleColor[u.role]}33`, color: roleColor[u.role] }}
                          >
                            {u.role}
                          </span>
                        </td>
                        <td style={{ fontSize: 13 }}>{u.base?.name || '—'}</td>
                        <td>
                          <span className={`badge ${u.isActive ? 'badge-success' : 'badge-muted'}`}>
                            {u.isActive ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                          {new Date(u.createdAt).toLocaleDateString()}
                        </td>
                        <td>
                          <button
                            className="btn btn-danger btn-sm"
                            onClick={() => handleDeleteUser(u._id)}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : (
        <>
          <div style={{ marginBottom: 20 }}>
            <button className="btn btn-primary" onClick={() => setShowBaseModal(true)}>
              + Add Base
            </button>
          </div>

          <div className="card" style={{ padding: 0 }}>
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Code</th>
                    <th>Location</th>
                    <th>Status</th>
                    <th>Created</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {bases.length === 0 ? (
                    <tr>
                      <td colSpan={6}>
                        <div className="empty-state">No bases found</div>
                      </td>
                    </tr>
                  ) : (
                    bases.map(b => (
                      <tr key={b._id}>
                        <td style={{ fontWeight: 500 }}>{b.name}</td>
                        <td style={{ fontFamily: 'var(--font-mono)', fontSize: 13 }}>{b.code}</td>
                        <td style={{ fontSize: 13 }}>{b.location}</td>
                        <td>
                          <span className={`badge ${b.isActive ? 'badge-success' : 'badge-muted'}`}>
                            {b.isActive ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                          {new Date(b.createdAt).toLocaleDateString()}
                        </td>
                        <td>
                          <button
                            className="btn btn-danger btn-sm"
                            onClick={() => handleDeleteBase(b._id)}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* User Modal */}
      {showUserModal && (
        <div className="modal-overlay" onClick={() => setShowUserModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2 className="modal-title">Create User</h2>
            {userError && <div className="error-msg" style={{ marginBottom: 14 }}>{userError}</div>}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input
                  value={userForm.name}
                  onChange={e => setUserForm(f => ({ ...f, name: e.target.value }))}
                  placeholder="e.g. Col. James Wright"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input
                  type="email"
                  value={userForm.email}
                  onChange={e => setUserForm(f => ({ ...f, email: e.target.value }))}
                  placeholder="user@military.gov"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Password</label>
                <input
                  type="password"
                  value={userForm.password}
                  onChange={e => setUserForm(f => ({ ...f, password: e.target.value }))}
                  placeholder="••••••••"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Role</label>
                <select
                  value={userForm.role}
                  onChange={e => setUserForm(f => ({ ...f, role: e.target.value }))}
                >
                  <option value="logistics">Logistics Manager</option>
                  <option value="commander">Commander</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              {userForm.role !== 'admin' && (
                <div className="form-group">
                  <label className="form-label">Assigned Base</label>
                  <select
                    value={userForm.base}
                    onChange={e => setUserForm(f => ({ ...f, base: e.target.value }))}
                  >
                    <option value="">Select a base</option>
                    {bases.map(b => (
                      <option key={b._id} value={b._id}>
                        {b.name} ({b.code})
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 20 }}>
              <button className="btn btn-secondary" onClick={() => setShowUserModal(false)}>
                Cancel
              </button>
              <button
                className="btn btn-primary"
                onClick={handleUserSubmit}
                disabled={userSaving}
              >
                {userSaving ? 'Creating...' : 'Create User'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Base Modal */}
      {showBaseModal && (
        <div className="modal-overlay" onClick={() => setShowBaseModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2 className="modal-title">Create Military Base</h2>
            {baseError && <div className="error-msg" style={{ marginBottom: 14 }}>{baseError}</div>}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="form-group">
                <label className="form-label">Base Name</label>
                <input
                  value={baseForm.name}
                  onChange={e => setBaseForm(f => ({ ...f, name: e.target.value }))}
                  placeholder="e.g. Fort Liberty"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Base Code</label>
                <input
                  value={baseForm.code}
                  onChange={e => setBaseForm(f => ({ ...f, code: e.target.value.toUpperCase() }))}
                  placeholder="e.g. ALPHA"
                  maxLength={10}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Location</label>
                <input
                  value={baseForm.location}
                  onChange={e => setBaseForm(f => ({ ...f, location: e.target.value }))}
                  placeholder="e.g. Northern Sector"
                />
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 20 }}>
              <button className="btn btn-secondary" onClick={() => setShowBaseModal(false)}>
                Cancel
              </button>
              <button
                className="btn btn-primary"
                onClick={handleBaseSubmit}
                disabled={baseSaving}
              >
                {baseSaving ? 'Creating...' : 'Create Base'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
