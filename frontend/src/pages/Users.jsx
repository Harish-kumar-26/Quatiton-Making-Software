import { useState, useEffect } from 'react';
import { authApi } from '../api/client';
import useAuthStore from '../store/authStore';
import toast from 'react-hot-toast';
import { UserPlus, Trash2, Shield, Users as UsersIcon, Crown, User, Eye, EyeOff } from 'lucide-react';

const ROLE_CONFIG = {
  super_user: { label: 'Super Admin', color: '#f59e0b', bg: 'rgba(245,158,11,0.1)', icon: Crown },
  admin:      { label: 'Admin',       color: '#6366f1', bg: 'rgba(99,102,241,0.1)',  icon: Shield },
  account:    { label: 'Account',     color: '#10b981', bg: 'rgba(16,185,129,0.1)',  icon: User },
};

export default function Users() {
  const { role: myRole } = useAuthStore();
  const [users, setUsers]           = useState([]);
  const [loading, setLoading]       = useState(true);
  const [creating, setCreating]     = useState(false);
  const [showForm, setShowForm]     = useState(false);
  const [showPass, setShowPass]     = useState(false);
  const [form, setForm]             = useState({ username: '', password: '', role: 'account' });

  if (myRole !== 'super_user') {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh', flexDirection: 'column', gap: 16 }}>
        <Shield size={48} color="#ef4444" />
        <h2 style={{ color: 'var(--color-text)' }}>Access Denied</h2>
        <p style={{ color: 'var(--color-text-muted)' }}>Only Super Admin can manage users.</p>
      </div>
    );
  }

  const fetchUsers = async () => {
    try {
      const res = await authApi.listUsers();
      setUsers(res.data);
    } catch { toast.error('Failed to load users'); }
    setLoading(false);
  };

  useEffect(() => { fetchUsers(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.username || !form.password) return;
    setCreating(true);
    try {
      await authApi.createUser(form);
      toast.success(`User "${form.username}" created!`);
      setForm({ username: '', password: '', role: 'account' });
      setShowForm(false);
      fetchUsers();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to create user');
    }
    setCreating(false);
  };

  const handleDelete = async (id, username) => {
    if (!window.confirm(`Delete user "${username}"? This cannot be undone.`)) return;
    try {
      await authApi.deleteUser(id);
      toast.success(`User "${username}" deleted`);
      fetchUsers();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to delete user');
    }
  };

  const userCount = users.length;
  const atLimit   = userCount >= 3;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 10 }}>
            <UsersIcon size={22} /> User Management
          </h1>
          <p style={{ color: 'var(--color-text-muted)', fontSize: 13, marginTop: 4 }}>
            Manage team members. Maximum 3 users allowed.
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {/* Slot counter */}
          <div style={{
            padding: '6px 14px', borderRadius: 20,
            background: atLimit ? 'rgba(239,68,68,0.1)' : 'rgba(16,185,129,0.1)',
            border: `1px solid ${atLimit ? '#ef4444' : '#10b981'}`,
            fontSize: 13, fontWeight: 700,
            color: atLimit ? '#ef4444' : '#10b981'
          }}>
            {userCount} / 3 Users
          </div>
          {!atLimit && (
            <button
              onClick={() => setShowForm(!showForm)}
              className="btn btn-primary"
              style={{ display: 'flex', alignItems: 'center', gap: 8 }}
            >
              <UserPlus size={16} /> Add User
            </button>
          )}
        </div>
      </div>

      {/* Add User Form */}
      {showForm && (
        <div style={{
          background: 'var(--color-surface)', border: '1px solid var(--color-primary)',
          borderRadius: 12, padding: 24,
          boxShadow: '0 0 20px rgba(99,102,241,0.1)'
        }}>
          <h3 style={{ marginBottom: 20, fontSize: 15, display: 'flex', alignItems: 'center', gap: 8 }}>
            <UserPlus size={16} color="var(--color-primary)" /> Create New User
          </h3>
          <form onSubmit={handleCreate} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--color-text-muted)', marginBottom: 6 }}>
                USERNAME
              </label>
              <input
                type="text"
                className="form-input"
                value={form.username}
                onChange={e => setForm({ ...form, username: e.target.value })}
                placeholder="e.g. john_doe"
                required
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--color-text-muted)', marginBottom: 6 }}>
                PASSWORD
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showPass ? 'text' : 'password'}
                  className="form-input"
                  value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })}
                  placeholder="Strong password"
                  style={{ paddingRight: 40 }}
                  required
                />
                <button type="button" onClick={() => setShowPass(!showPass)} style={{
                  position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
                  background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-muted)', padding: 0
                }}>
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--color-text-muted)', marginBottom: 6 }}>
                ROLE
              </label>
              <select className="form-input" value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}>
                <option value="account">Account — Drafts quotes, submits for review</option>
                <option value="admin">Admin — Approves quotes, generates PDFs</option>
              </select>
            </div>
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 10 }}>
              <button type="submit" disabled={creating} className="btn btn-primary" style={{ flex: 1 }}>
                {creating ? 'Creating...' : 'Create User'}
              </button>
              <button type="button" onClick={() => setShowForm(false)} className="btn btn-secondary" style={{ flex: 1 }}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Users Table */}
      <div style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 12, overflow: 'hidden' }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--color-border)', fontWeight: 700, fontSize: 13, color: 'var(--color-text-muted)' }}>
          TEAM MEMBERS
        </div>
        {loading ? (
          <div style={{ padding: 40, textAlign: 'center', color: 'var(--color-text-muted)' }}>Loading users...</div>
        ) : users.length === 0 ? (
          <div style={{ padding: 40, textAlign: 'center', color: 'var(--color-text-muted)' }}>No users found.</div>
        ) : (
          users.map((u, i) => {
            const cfg = ROLE_CONFIG[u.role] || ROLE_CONFIG.account;
            const Icon = cfg.icon;
            const isMe = u.username === useAuthStore.getState().username;
            return (
              <div key={u.id} style={{
                display: 'flex', alignItems: 'center', gap: 16,
                padding: '16px 20px',
                borderBottom: i < users.length - 1 ? '1px solid var(--color-border)' : 'none',
                transition: 'background 0.15s'
              }}
                onMouseEnter={e => e.currentTarget.style.background = 'var(--color-surface-2)'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
              >
                {/* Avatar */}
                <div style={{
                  width: 40, height: 40, borderRadius: '50%',
                  background: cfg.bg, border: `2px solid ${cfg.color}`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
                }}>
                  <Icon size={18} color={cfg.color} />
                </div>

                {/* Info */}
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--color-text)', display: 'flex', alignItems: 'center', gap: 8 }}>
                    {u.username}
                    {isMe && <span style={{ fontSize: 10, fontWeight: 800, background: 'rgba(99,102,241,0.15)', color: '#818cf8', padding: '2px 8px', borderRadius: 99 }}>YOU</span>}
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 2 }}>
                    Created {new Date(u.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </div>
                </div>

                {/* Role Badge */}
                <div style={{
                  padding: '4px 12px', borderRadius: 20, fontSize: 11, fontWeight: 700,
                  background: cfg.bg, color: cfg.color, border: `1px solid ${cfg.color}44`
                }}>
                  {cfg.label}
                </div>

                {/* Delete */}
                {!isMe && (
                  <button
                    onClick={() => handleDelete(u.id, u.username)}
                    style={{
                      background: 'none', border: '1px solid transparent', borderRadius: 8,
                      color: 'var(--color-text-muted)', cursor: 'pointer', padding: '6px 8px',
                      transition: 'all 0.2s'
                    }}
                    onMouseEnter={e => { e.currentTarget.style.color = '#ef4444'; e.currentTarget.style.borderColor = '#ef4444'; e.currentTarget.style.background = 'rgba(239,68,68,0.08)'; }}
                    onMouseLeave={e => { e.currentTarget.style.color = 'var(--color-text-muted)'; e.currentTarget.style.borderColor = 'transparent'; e.currentTarget.style.background = 'none'; }}
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
            );
          })
        )}
      </div>

      {atLimit && (
        <div style={{
          padding: 16, borderRadius: 10, background: 'rgba(245,158,11,0.08)',
          border: '1px solid rgba(245,158,11,0.3)', color: '#f59e0b', fontSize: 13, fontWeight: 600
        }}>
          ⚠️ Maximum 3 users reached. Delete a user to add a new one.
        </div>
      )}
    </div>
  );
}
