import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { quotesApi } from '../api/client';
import useAuthStore from '../store/authStore';
import toast from 'react-hot-toast';
import { CheckCircle, XCircle, Clock, Eye, FileText, User, CalendarDays } from 'lucide-react';

export default function ApprovePage() {
  const { role } = useAuthStore();
  const [quotes, setQuotes]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter]   = useState('PENDING_REVIEW'); // PENDING_REVIEW | APPROVED | DECLINED | ALL

  if (!['admin', 'super_user'].includes(role)) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh', flexDirection: 'column', gap: 16 }}>
        <XCircle size={48} color="#ef4444" />
        <h2 style={{ color: 'var(--color-text)' }}>Access Denied</h2>
        <p style={{ color: 'var(--color-text-muted)' }}>Only Admin or Super Admin can approve quotes.</p>
      </div>
    );
  }

  const fetchQuotes = async () => {
    setLoading(true);
    try {
      const res = await quotesApi.list();
      setQuotes(res.data);
    } catch { toast.error('Failed to load quotes'); }
    setLoading(false);
  };

  useEffect(() => { fetchQuotes(); }, []);

  const handleAction = async (id, newStatus) => {
    try {
      await quotesApi.updateStatus(id, newStatus);
      toast.success(newStatus === 'APPROVED' ? 'Quote Approved! ✅' : 'Quote Declined ❌');
      fetchQuotes();
    } catch { toast.error('Action failed'); }
  };

  const filtered = filter === 'ALL' ? quotes : quotes.filter(q => q.status === filter);
  const pendingCount = quotes.filter(q => q.status === 'PENDING_REVIEW').length;

  const STATUS_STYLE = {
    PENDING_REVIEW: { color: '#f59e0b', bg: 'rgba(245,158,11,0.1)', label: 'Pending Review' },
    APPROVED:       { color: '#10b981', bg: 'rgba(16,185,129,0.1)', label: 'Approved' },
    DECLINED:       { color: '#ef4444', bg: 'rgba(239,68,68,0.1)',  label: 'Declined' },
    DRAFT:          { color: '#6b7280', bg: 'rgba(107,114,128,0.1)', label: 'Draft' },
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 10 }}>
            <CheckCircle size={22} color="#10b981" /> Approve Quotations
          </h1>
          <p style={{ color: 'var(--color-text-muted)', fontSize: 13, marginTop: 4 }}>
            Review and approve or decline quotes submitted by Account users.
          </p>
        </div>
        {pendingCount > 0 && (
          <div style={{
            padding: '8px 16px', borderRadius: 20,
            background: 'rgba(245,158,11,0.1)', border: '1px solid #f59e0b',
            color: '#f59e0b', fontWeight: 700, fontSize: 13,
            display: 'flex', alignItems: 'center', gap: 8
          }}>
            <Clock size={15} /> {pendingCount} Pending Review
          </div>
        )}
      </div>

      {/* Filter Tabs */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {[
          { key: 'PENDING_REVIEW', label: 'Pending', count: quotes.filter(q => q.status === 'PENDING_REVIEW').length },
          { key: 'APPROVED', label: 'Approved', count: quotes.filter(q => q.status === 'APPROVED').length },
          { key: 'DECLINED', label: 'Declined', count: quotes.filter(q => q.status === 'DECLINED').length },
          { key: 'ALL', label: 'All Quotes', count: quotes.length },
        ].map(tab => (
          <button
            key={tab.key}
            onClick={() => setFilter(tab.key)}
            style={{
              padding: '8px 16px', borderRadius: 8, border: 'none', cursor: 'pointer',
              fontWeight: 600, fontSize: 13, transition: 'all 0.2s',
              background: filter === tab.key ? 'var(--color-primary)' : 'var(--color-surface)',
              color: filter === tab.key ? '#fff' : 'var(--color-text-muted)',
              border: filter === tab.key ? 'none' : '1px solid var(--color-border)',
              display: 'flex', alignItems: 'center', gap: 6
            }}
          >
            {tab.label}
            <span style={{
              padding: '1px 7px', borderRadius: 99, fontSize: 11,
              background: filter === tab.key ? 'rgba(255,255,255,0.2)' : 'var(--color-surface-2)',
              color: filter === tab.key ? '#fff' : 'var(--color-text-muted)'
            }}>
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* Quotes List */}
      <div style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 12, overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: 48, textAlign: 'center', color: 'var(--color-text-muted)' }}>Loading quotes...</div>
        ) : filtered.length === 0 ? (
          <div style={{ padding: 48, textAlign: 'center', color: 'var(--color-text-muted)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
            <FileText size={40} strokeWidth={1} />
            <div>No quotes in this category.</div>
          </div>
        ) : (
          filtered.map((q, i) => {
            const st = STATUS_STYLE[q.status] || STATUS_STYLE.DRAFT;
            const isPending = q.status === 'PENDING_REVIEW';
            return (
              <div key={q.id} style={{
                display: 'flex', alignItems: 'center', gap: 16, padding: '16px 20px', flexWrap: 'wrap',
                borderBottom: i < filtered.length - 1 ? '1px solid var(--color-border)' : 'none',
                transition: 'background 0.15s'
              }}
                onMouseEnter={e => e.currentTarget.style.background = 'var(--color-surface-2)'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
              >
                {/* Icon */}
                <div style={{
                  width: 40, height: 40, borderRadius: 10,
                  background: st.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
                }}>
                  <FileText size={18} color={st.color} />
                </div>

                {/* Info */}
                <div style={{ flex: 1, minWidth: 180 }}>
                  <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--color-text)' }}>{q.ref_no}</div>
                  <div style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 2, display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <User size={11} /> {q.client_name || 'Unknown Client'}
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <CalendarDays size={11} /> {q.quote_date}
                    </span>
                  </div>
                </div>

                {/* Amount */}
                <div style={{ textAlign: 'right', minWidth: 100 }}>
                  <div style={{ fontWeight: 800, fontSize: 15, color: 'var(--color-text)' }}>
                    ₹{Math.round(q.gross_total || 0).toLocaleString('en-IN')}
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>Total</div>
                </div>

                {/* Status */}
                <div style={{
                  padding: '4px 12px', borderRadius: 20, fontSize: 11, fontWeight: 700,
                  background: st.bg, color: st.color
                }}>
                  {st.label}
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <Link to={`/quotes/${q.id}`} style={{ textDecoration: 'none' }}>
                    <button style={{
                      padding: '7px 14px', borderRadius: 8, border: '1px solid var(--color-border)',
                      background: 'transparent', color: 'var(--color-text-muted)', cursor: 'pointer',
                      fontSize: 12, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6
                    }}>
                      <Eye size={14} /> View
                    </button>
                  </Link>
                  {isPending && (
                    <>
                      <button
                        onClick={() => handleAction(q.id, 'APPROVED')}
                        style={{
                          padding: '7px 14px', borderRadius: 8, border: 'none',
                          background: '#10b981', color: '#fff', cursor: 'pointer',
                          fontSize: 12, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6
                        }}
                      >
                        <CheckCircle size={14} /> Approve
                      </button>
                      <button
                        onClick={() => handleAction(q.id, 'DECLINED')}
                        style={{
                          padding: '7px 14px', borderRadius: 8, border: '1px solid #ef4444',
                          background: 'transparent', color: '#ef4444', cursor: 'pointer',
                          fontSize: 12, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6
                        }}
                      >
                        <XCircle size={14} /> Decline
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
