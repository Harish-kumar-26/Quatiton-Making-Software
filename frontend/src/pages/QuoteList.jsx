/**
 * QuoteList — All quotations with search and status filter.
 */
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileText, Eye, Trash2, Plus, Search, Filter, Check, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { quotesApi } from '../api/client';
import useAuthStore from '../store/authStore';

const STATUS_BADGE = {
  DRAFT:    'badge badge-draft',
  PENDING_REVIEW: 'badge badge-sent',
  APPROVED: 'badge badge-accepted',
};

export default function QuoteList() {
  const { role } = useAuthStore();
  const [quotes, setQuotes] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const handleStatusUpdate = async (id, status) => {
    try {
      await quotesApi.update(id, { status });
      toast.success(`Quote marked as ${status}`);
      load();
    } catch {
      toast.error('Failed to update status');
    }
  };

  const load = async () => {
    try { 
      const r = await quotesApi.list(); 
      setQuotes(r.data); 
    } catch { 
      toast.error('Failed to load quotes'); 
    } finally { 
      setLoading(false); 
    }
  };
  
  useEffect(() => { load(); }, []);

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this quotation?')) return;
    try { 
      await quotesApi.delete(id); 
      toast.success('Quotation deleted'); 
      load(); 
    } catch { 
      toast.error('Failed to delete quotation'); 
    }
  };

  const filtered = quotes.filter(q =>
    (q.ref_no || '').toLowerCase().includes(search.toLowerCase()) ||
    (q.client_name || '').toLowerCase().includes(search.toLowerCase()) ||
    (q.subject || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="animate-fade-in" style={{ paddingBottom: 60 }}>
      {/* Page Header */}
      <div className="page-header">
        <div>
          <h1>Quotations</h1>
          <p style={{ color: 'var(--color-text-muted)', fontSize: 13, marginTop: 4 }}>
            Manage and track all your generated quotations
          </p>
        </div>
        <Link to="/quotes/new" className="btn btn-primary">
          <Plus size={16} /> Create Quotation
        </Link>
      </div>

      <div className="card">
        {/* Toolbar */}
        <div className="quote-toolbar" style={{ padding: '16px 20px', borderBottom: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ position: 'relative', flex: 1, maxWidth: 400 }}>
            <Search size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }} />
            <input 
              placeholder="Search by reference, client, or subject..." 
              value={search} 
              onChange={e => setSearch(e.target.value)} 
              style={{ paddingLeft: 38 }}
            />
          </div>
          <button className="btn btn-secondary">
            <Filter size={16} /> Filter Status
          </button>
        </div>

        {loading ? (
          <div style={{ padding: '60px 20px', textAlign: 'center', color: 'var(--color-text-muted)' }}>Loading quotations...</div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon"><FileText size={32} /></div>
            <h3 style={{ marginBottom: 6 }}>{search ? 'No quotations found' : 'No quotations yet'}</h3>
            <p style={{ fontSize: 13, marginBottom: 16, maxWidth: 340 }}>
              {search ? 'Try adjusting your search terms.' : 'Create your first quotation to start tracking your business pipeline.'}
            </p>
            {!search && (
              <Link to="/quotes/new" className="btn btn-primary">
                <Plus size={16} /> Create Quotation
              </Link>
            )}
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th style={{ paddingLeft: 20 }}>Reference No.</th>
                  <th>Customer</th>
                  <th>Subject</th>
                  <th>Date</th>
                  <th style={{ textAlign: 'right' }}>Amount</th>
                  <th style={{ textAlign: 'center' }}>Status</th>
                  <th style={{ textAlign: 'right', paddingRight: 20 }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(q => (
                  <tr key={q.id}>
                    <td data-label="Reference" style={{ paddingLeft: 20 }}>
                      <Link to={`/quotes/${q.id}`} style={{ fontWeight: 700, color: 'var(--color-primary)', textDecoration: 'none', fontSize: 13 }}>
                        {q.ref_no}
                      </Link>
                    </td>
                    <td data-label="Customer" style={{ fontWeight: 600 }}>{q.client_name || '—'}</td>
                    <td data-label="Subject" style={{ color: 'var(--color-text-muted)', maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {q.subject || '—'}
                    </td>
                    <td data-label="Date" style={{ color: 'var(--color-text-muted)' }}>{q.date || q.quote_date || '—'}</td>
                    <td data-label="Amount" style={{ textAlign: 'right', fontWeight: 700 }}>
                      ₹{Math.round(q.gross_total || 0).toLocaleString('en-IN')}
                    </td>
                      <td data-label="Status" style={{ textAlign: 'center' }}>
                        <span className={STATUS_BADGE[q.status] || 'badge badge-draft'}>{q.status || 'DRAFT'}</span>
                      </td>
                      <td className="td-actions" style={{ textAlign: 'right', paddingRight: 20 }}>
                        <div style={{ display: 'flex', gap: 4, justifyContent: 'flex-end' }}>
                          {(role === 'admin' || role === 'super_user') && q.status === 'PENDING_REVIEW' && (
                            <>
                              <button onClick={() => handleStatusUpdate(q.id, 'APPROVED')} className="btn-icon" style={{ color: '#10b981' }} title="Approve">
                                <Check size={16} />
                              </button>
                              <button onClick={() => handleStatusUpdate(q.id, 'DRAFT')} className="btn-icon" style={{ color: '#f43f5e' }} title="Reject">
                                <X size={16} />
                              </button>
                            </>
                          )}
                          <Link to={`/quotes/${q.id}`} className="btn-icon" title="View/Edit">
                            <Eye size={16} />
                          </Link>
                          <button onClick={() => handleDelete(q.id)} className="btn-icon danger" title="Delete">
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
