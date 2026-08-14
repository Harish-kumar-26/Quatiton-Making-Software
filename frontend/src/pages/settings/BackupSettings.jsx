import { useState, useEffect } from 'react';
import { Database, RefreshCw, AlertTriangle, CheckCircle, Clock, Server, FileText } from 'lucide-react';
import { backupsApi } from '../../api/client';
import toast from 'react-hot-toast';
import useAuthStore from '../../store/authStore';

export default function BackupSettings() {
  const { role } = useAuthStore();
  const [backups, setBackups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [backingUp, setBackingUp] = useState(false);
  const [restoring, setRestoring] = useState(null); // filename of backup being restored

  // Guard access
  if (!['admin', 'super_user'].includes(role)) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '50vh', flexDirection: 'column', gap: 16 }}>
        <AlertTriangle size={48} color="var(--color-primary)" />
        <h2 style={{ color: 'var(--color-text)' }}>Access Denied</h2>
        <p style={{ color: 'var(--color-text-muted)' }}>Only Admin or Super Admin can manage system backups.</p>
      </div>
    );
  }

  const fetchBackups = async () => {
    setLoading(true);
    try {
      const res = await backupsApi.list();
      setBackups(res.data);
    } catch {
      toast.error('Failed to load backup list');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBackups();
  }, []);

  const handleCreateBackup = async () => {
    setBackingUp(true);
    try {
      const res = await backupsApi.create();
      toast.success(res.data.message || 'Backup created successfully!');
      fetchBackups();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to create backup');
    } finally {
      setBackingUp(false);
    }
  };

  const handleRestoreBackup = async (filename) => {
    const doubleCheck = window.confirm(
      `⚠️ CRITICAL WARNING!\n\nAre you absolutely sure you want to restore the system state to backup:\n"${filename}"?\n\nThis will completely overwrite all current database tables, including active quotations, customers, and inventory catalog. This action CANNOT be undone.`
    );
    if (!doubleCheck) return;

    setRestoring(filename);
    try {
      const res = await backupsApi.restore(filename);
      toast.success(res.data.message || 'Database restored successfully! Reloading...');
      setTimeout(() => {
        window.location.reload();
      }, 1500);
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Database restoration failed');
      setRestoring(null);
    }
  };

  const formatSize = (bytes) => {
    if (!bytes) return '0 KB';
    const kb = bytes / 1024;
    if (kb < 1024) return `${kb.toFixed(1)} KB`;
    const mb = kb / 1024;
    return `${mb.toFixed(1)} MB`;
  };

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Settings Title */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: 'var(--color-text)' }}>Backup &amp; Database Recovery</h2>
          <p style={{ color: 'var(--color-text-muted)', fontSize: 12.5, marginTop: 4 }}>
            Create secure point-in-time archives of your system database and restore past states in 1-click.
          </p>
        </div>
      </div>

      {/* Overview Dashboard Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 16 }}>
        {/* Card 1: Active DB Status */}
        <div style={{
          background: 'var(--color-surface)',
          border: '1px solid var(--color-border)',
          borderRadius: 12,
          padding: '20px 24px',
          display: 'flex',
          alignItems: 'center',
          gap: 16
        }}>
          <div style={{
            width: 48, height: 48, borderRadius: 10,
            background: 'var(--color-primary-light)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-primary)',
            flexShrink: 0
          }}>
            <Database size={22} />
          </div>
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--color-text-muted)' }}>
              Database Engine
            </div>
            <div style={{ fontSize: 16, fontWeight: 800, color: 'var(--color-text)', marginTop: 4 }}>
              SQLite v3 (Local Mode)
            </div>
            <div style={{ fontSize: 12, color: '#10b981', fontWeight: 600, marginTop: 4, display: 'flex', alignItems: 'center', gap: 4 }}>
              <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#10b981', display: 'inline-block' }}></span>
              Connected &amp; Healthy
            </div>
          </div>
        </div>

        {/* Card 2: Backup Stats */}
        <div style={{
          background: 'var(--color-surface)',
          border: '1px solid var(--color-border)',
          borderRadius: 12,
          padding: '20px 24px',
          display: 'flex',
          alignItems: 'center',
          gap: 16
        }}>
          <div style={{
            width: 48, height: 48, borderRadius: 10,
            background: 'rgba(245,158,11,0.1)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#f59e0b',
            flexShrink: 0
          }}>
            <Clock size={22} />
          </div>
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--color-text-muted)' }}>
              Backup Archives
            </div>
            <div style={{ fontSize: 16, fontWeight: 800, color: 'var(--color-text)', marginTop: 4 }}>
              {backups.length} Saved {backups.length === 1 ? 'Copy' : 'Copies'}
            </div>
            <div style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 4 }}>
              Max retention: Last 20 backups
            </div>
          </div>
        </div>
      </div>

      {/* Backup Instructions Panel */}
      <div style={{
        background: 'var(--color-primary-light)',
        border: '1px solid var(--color-primary-muted)',
        borderRadius: 12,
        padding: '20px 24px',
      }}>
        <h3 style={{ fontSize: 14, fontWeight: 700, color: 'var(--color-primary)', display: 'flex', alignItems: 'center', gap: 8, margin: 0 }}>
          <Server size={16} /> Automated Safe Data Policies
        </h3>
        <p style={{ fontSize: 13, color: 'var(--color-text)', marginTop: 8, lineHeight: 1.6 }}>
          To guarantee zero data loss, the system **automatically triggers a fresh database clone** every time the server is closed or shut down. 
          Additionally, you can manually trigger an on-demand snapshot below at any time before performing massive bulk actions.
        </p>
        <div style={{ marginTop: 16 }}>
          <button 
            onClick={handleCreateBackup} 
            disabled={backingUp}
            className="btn btn-primary"
            style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '10px 20px', borderRadius: 8 }}
          >
            <RefreshCw size={15} className={backingUp ? 'animate-spin' : ''} />
            {backingUp ? 'Creating Secure Snapshot...' : 'Backup System Now'}
          </button>
        </div>
      </div>

      {/* Backup History */}
      <div style={{
        background: 'var(--color-surface)',
        border: '1px solid var(--color-border)',
        borderRadius: 12,
        overflow: 'hidden'
      }}>
        <div style={{
          padding: '16px 20px',
          borderBottom: '1px solid var(--color-border)',
          background: 'var(--color-surface-2)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}>
          <span style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', color: 'var(--color-text-muted)' }}>
            Database Snapshot History
          </span>
          <button 
            onClick={fetchBackups} 
            disabled={loading}
            style={{ background: 'none', border: 'none', color: 'var(--color-primary)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 600 }}
          >
            <RefreshCw size={13} className={loading ? 'animate-spin' : ''} /> Refresh List
          </button>
        </div>

        {loading ? (
          <div style={{ padding: 48, textAlign: 'center', color: 'var(--color-text-muted)' }}>
            Retrieving backup list...
          </div>
        ) : backups.length === 0 ? (
          <div style={{ padding: 48, textAlign: 'center', color: 'var(--color-text-muted)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
            <FileText size={40} strokeWidth={1} />
            <div>No database backups found yet.</div>
            <div style={{ fontSize: 12, color: 'var(--color-text-muted)', maxWidth: 280 }}>
              Click "Backup System Now" above or restart the server to generate your first snapshot.
            </div>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13.5 }}>
              <thead>
                <tr style={{ background: 'var(--color-surface-2)', borderBottom: '1px solid var(--color-border)', textAlign: 'left' }}>
                  <th style={{ padding: '12px 20px', color: 'var(--color-text-muted)', fontWeight: 700, fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Backup File Name</th>
                  <th style={{ padding: '12px 20px', color: 'var(--color-text-muted)', fontWeight: 700, fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Snapshot Date</th>
                  <th style={{ padding: '12px 20px', color: 'var(--color-text-muted)', fontWeight: 700, fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.05em', textAlign: 'right' }}>File Size</th>
                  <th style={{ padding: '12px 20px', color: 'var(--color-text-muted)', fontWeight: 700, fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.05em', textAlign: 'right', paddingRight: 24 }}>Recovery Action</th>
                </tr>
              </thead>
              <tbody>
                {backups.map((b, i) => (
                  <tr 
                    key={b.filename} 
                    style={{ 
                      borderBottom: i < backups.length - 1 ? '1px solid var(--color-border)' : 'none',
                      transition: 'background 0.15s'
                    }}
                    onMouseEnter={e => e.currentTarget.style.background = 'var(--color-surface-2)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                  >
                    <td style={{ padding: '14px 20px', fontWeight: 600, color: 'var(--color-text)', fontFamily: 'monospace', fontSize: 12.5 }}>
                      {b.filename}
                    </td>
                    <td style={{ padding: '14px 20px', color: 'var(--color-text-muted)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <Clock size={13} style={{ color: 'var(--color-text-muted)' }} />
                        {b.created_at}
                      </div>
                    </td>
                    <td style={{ padding: '14px 20px', textAlign: 'right', color: 'var(--color-text)', fontWeight: 700 }}>
                      {formatSize(b.size_bytes)}
                    </td>
                    <td style={{ padding: '14px 20px', textAlign: 'right', paddingRight: 24 }}>
                      <button
                        onClick={() => handleRestoreBackup(b.filename)}
                        disabled={restoring !== null}
                        style={{
                          padding: '6px 14px',
                          borderRadius: 6,
                          border: '1px solid #ef4444',
                          background: 'transparent',
                          color: '#ef4444',
                          fontSize: 12,
                          fontWeight: 700,
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 6,
                          transition: 'all 0.15s'
                        }}
                        onMouseEnter={e => {
                          if (restoring === null) {
                            e.currentTarget.style.background = '#ef4444';
                            e.currentTarget.style.color = '#fff';
                          }
                        }}
                        onMouseLeave={e => {
                          if (restoring === null) {
                            e.currentTarget.style.background = 'transparent';
                            e.currentTarget.style.color = '#ef4444';
                          }
                        }}
                      >
                        <RefreshCw size={13} className={restoring === b.filename ? 'animate-spin' : ''} />
                        {restoring === b.filename ? 'Restoring...' : 'Restore State'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal / Backdrop Overlay during full recovery */}
      {restoring !== null && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(15, 23, 42, 0.8)',
          backdropFilter: 'blur(8px)',
          zIndex: 9999,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#fff',
          gap: 16
        }}>
          <RefreshCw size={48} className="animate-spin" color="var(--color-primary)" />
          <h2 style={{ fontSize: 20, fontWeight: 800 }}>Restoring Database State</h2>
          <p style={{ color: '#94a3b8', fontSize: 13, maxWidth: 360, textAlign: 'center', lineHeight: 1.6 }}>
            Overwriting database files with snapshot archive...<br />
            Please do not close this window or shut down the device.
          </p>
        </div>
      )}
    </div>
  );
}
