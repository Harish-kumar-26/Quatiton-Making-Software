/**
 * Customers (CRM) List — Dynamic, interactive table
 */
import { useEffect, useState } from 'react';
import { Plus, Edit, Trash2, X, Users, Search, Upload, Download } from 'lucide-react';
import toast from 'react-hot-toast';
import { clientsApi } from '../api/client';

import { useNavigate } from 'react-router-dom';

const EMPTY = { company: '', name: '', email: '', phone: '', address: '' };

// Standard state-machine CSV parser that handles newlines and commas inside double quotes safely
function parseCSV(text) {
  const lines = [];
  let row = [""];
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    const next = text[i+1];
    if (c === '"') {
      if (inQuotes && next === '"') {
        row[row.length - 1] += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (c === ',' && !inQuotes) {
      row.push('');
    } else if ((c === '\r' || c === '\n') && !inQuotes) {
      if (c === '\r' && next === '\n') {
        i++;
      }
      lines.push(row);
      row = [''];
    } else {
      row[row.length - 1] += c;
    }
  }
  if (row.length > 1 || row[0] !== '') {
    lines.push(row);
  }
  return lines;
}

export default function ClientsPage() {
  const navigate = useNavigate();
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search,  setSearch]  = useState('');

  const load = async () => {
    try { setClients((await clientsApi.list()).data); } catch {}
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const openNew  = () => navigate('/clients/new');
  const openEdit = (c) => navigate(`/clients/${c.id}`);


  const handleDelete = async (id) => {
    if (!confirm('Delete this customer?')) return;
    try { await clientsApi.delete(id); toast.success('Deleted'); load(); }
    catch { toast.error('Delete failed'); }
  };

  const handleCSVUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (evt) => {
      const text = evt.target.result;
      try {
        const rows = parseCSV(text);
        if (rows.length < 2) {
          toast.error('CSV is empty or invalid');
          return;
        }

        const headers = rows[0].map(h => h.trim().toLowerCase());
        
        // Find indices
        const nameIdx = headers.findIndex(h => h.includes('contact') || h.includes('person') || h.includes('name'));
        const compIdx = headers.findIndex(h => h.includes('company') || h.includes('firm'));
        const emailIdx = headers.findIndex(h => h.includes('email'));
        const phoneIdx = headers.findIndex(h => h.includes('phone') || h.includes('mobile'));
        const addrIdx = headers.findIndex(h => h.includes('address'));
        const cityIdx = headers.findIndex(h => h.includes('city'));
        const stateNameIdx = headers.findIndex(h => h.includes('state') && !h.includes('code'));
        const stateCodeIdx = headers.findIndex(h => h.includes('state code') || h.includes('code'));
        const gstIdx = headers.findIndex(h => h.includes('gst'));

        if (nameIdx === -1 && compIdx === -1) {
          toast.error('CSV must have a column containing "Name/Contact Person" or "Company"');
          return;
        }

        const parsedClients = [];
        for (let i = 1; i < rows.length; i++) {
          const row = rows[i];
          if (row.length === 0 || (row.length === 1 && row[0] === '')) continue;

          const val = (idx) => (idx !== -1 && row[idx] !== undefined) ? row[idx].trim() : '';

          // Name is required, fallback on company if name is empty
          const name = val(nameIdx) || val(compIdx);
          if (!name) continue;

          const company = val(compIdx);
          const email = val(emailIdx);
          const phone = val(phoneIdx);
          const address = val(addrIdx);
          const contact_person = val(nameIdx);
          const city = val(cityIdx);
          const state_name = val(stateNameIdx);
          const state_code = val(stateCodeIdx);
          const gst_no = val(gstIdx);

          parsedClients.push({
            name,
            company,
            email,
            phone,
            address,
            contact_person,
            city,
            state_name,
            state_code,
            gst_no
          });
        }

        if (parsedClients.length === 0) {
          toast.error('No valid customers found in CSV');
          return;
        }

        const loadToast = toast.loading(`Importing ${parsedClients.length} customers...`);
        try {
          await clientsApi.bulkCreate(parsedClients);
          toast.success(`Successfully imported ${parsedClients.length} customers!`, { id: loadToast });
          load();
        } catch (err) {
          toast.error(err.response?.data?.detail || 'Import failed', { id: loadToast });
        }
      } catch (err) {
        console.error(err);
        toast.error('Error parsing CSV file');
      }
    };
    reader.readAsText(file);
    e.target.value = ''; // Reset input to allow re-uploading same file
  };

  const downloadTemplate = () => {
    const csvContent = 
      "Company Name,Contact Person,Email Address,Phone Number,Full Address,City,State,State Code,GSTIN\n" +
      "Jogi Communication,Kavtej Jogi,jogi@gmail.com,9217271307,Main Bazaar near Post Office,Barnala,Punjab,03,03ABDFJ7728K1Z5\n" +
      "Vedavakya Services,Gaurav Sharma,gaurav@vedavakya.com,9876543210,Sector 15,Chandigarh,Punjab,03,\n";

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'vedavakya_customer_import_template.csv');
    document.body.appendChild(link);
    link.click();
    link.remove();
    toast.success('Template downloaded! Populate customer details and import.');
  };

  const filtered = clients.filter(c =>
    `${c.company} ${c.name} ${c.email}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="animate-fade-in" style={{ width: '100%', margin: '0 auto', paddingBottom: 40 }}>

      {/* Page Header */}
      <div className="page-header">
        <div>
          <h1>Customers</h1>
          <p style={{ color: 'var(--color-text-muted)', fontSize: 13, marginTop: 3 }}>
            {clients.length} customer{clients.length !== 1 ? 's' : ''} in your CRM
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <button onClick={downloadTemplate} className="btn btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 12px', fontSize: 13 }}>
            <Download size={14} /> Template
          </button>
          
          <label className="btn btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 12px', cursor: 'pointer', margin: 0, fontSize: 13 }}>
            <Upload size={14} /> Import CSV
            <input type="file" accept=".csv" onChange={handleCSVUpload} style={{ display: 'none' }} />
          </label>

          <button onClick={openNew} className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 12px', fontSize: 13 }}>
            <Plus size={16} /> Add Customer
          </button>
        </div>
      </div>

      {/* Card with search + table */}
      <div className="card">
        {/* Toolbar */}
        <div className="clients-toolbar" style={{ padding: '12px 16px', borderBottom: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ position: 'relative', flex: 1, maxWidth: 320 }}>
            <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }} />
            <input
              placeholder="Search customers…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{ paddingLeft: 32, fontSize: 13 }}
            />
          </div>
        </div>

        {loading ? (
          <div style={{ padding: 40, textAlign: 'center', color: 'var(--color-text-muted)' }}>Loading…</div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon"><Users size={28} /></div>
            <h3 style={{ marginBottom: 6 }}>{search ? 'No results found' : 'No customers yet'}</h3>
            <p style={{ fontSize: 13, marginBottom: 16 }}>
              {search ? 'Try a different search term.' : 'Add your first customer to start creating quotations.'}
            </p>
            {!search && <button onClick={openNew} className="btn btn-primary btn-sm"><Plus size={14} /> Add Customer</button>}
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Company</th>
                <th>Contact Person</th>
                <th>Location</th>
                <th>Phone &amp; Email</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(c => (
                <tr key={c.id}>
                  <td data-label="Company">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{
                        width: 32, height: 32, borderRadius: 8, flexShrink: 0,
                        background: 'var(--color-primary-light)', color: 'var(--color-primary)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontWeight: 700, fontSize: 13,
                      }}>
                        {(c.company || c.name || '?')[0].toUpperCase()}
                      </div>
                      <div>
                        <div style={{ fontWeight: 600 }}>{c.company || '—'}</div>
                        {c.gst_no && <div style={{ fontSize: 11, color: 'var(--color-text-muted)', fontFamily: 'monospace', marginTop: 2 }}>GSTIN: {c.gst_no}</div>}
                      </div>
                    </div>
                  </td>
                  <td data-label="Contact" style={{ color: 'var(--color-text-muted)' }}>
                    <div>{c.name}</div>
                    {c.contact_person && <div style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>{c.contact_person}</div>}
                  </td>
                  <td data-label="Location" style={{ color: 'var(--color-text-muted)' }}>
                    {c.city || c.state_name ? (
                      <div>
                        {c.city || ''}
                        {c.city && c.state_name ? ', ' : ''}
                        {c.state_name ? `${c.state_name}${c.state_code ? ` (${c.state_code})` : ''}` : ''}
                      </div>
                    ) : '—'}
                  </td>
                  <td data-label="Phone / Email" style={{ color: 'var(--color-text-muted)' }}>
                    <div>{c.phone || '—'}</div>
                    {c.email && <div style={{ fontSize: 11 }}>{c.email}</div>}
                  </td>
                  <td className="td-actions" style={{ textAlign: 'right' }}>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 4 }}>
                      <button onClick={() => openEdit(c)} className="btn-icon"><Edit size={14} /></button>
                      <button onClick={() => handleDelete(c.id)} className="btn-icon danger"><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

    </div>
  );
}
