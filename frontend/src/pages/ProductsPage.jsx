/**
 * Item Master (Products) — Dynamic, searchable, with scope
 */
import { useEffect, useState } from 'react';
import { Plus, Edit, Trash2, Package, Search, Upload, Download } from 'lucide-react';
import toast from 'react-hot-toast';
import { productsApi } from '../api/client';
import { useNavigate } from 'react-router-dom';

const EMPTY = { sku: '', name: '', description: '', unit_price: 0, uom: 'Nos' };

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

export default function ProductsPage() {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [search,   setSearch]   = useState('');

  const load = async () => {
    try { setProducts((await productsApi.list()).data); } catch {}
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const openNew  = () => navigate('/products/new');
  const openEdit = (p) => navigate(`/products/${p.id}`);

  const handleDelete = async (id) => {
    if (!confirm('Delete this item?')) return;
    try { await productsApi.delete(id); toast.success('Deleted'); load(); }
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
        
        // Find header column indices
        const skuIdx = headers.findIndex(h => h.includes('sku') || h.includes('code'));
        const nameIdx = headers.findIndex(h => h.includes('name'));
        const scopeIdx = headers.findIndex(h => h.includes('scope'));
        const unitIdx = headers.findIndex(h => h.includes('uom') || h.includes('unit'));
        const priceIdx = headers.findIndex(h => h.includes('price') || h.includes('rate') || h.includes('cost'));
        const taxIdx = headers.findIndex(h => h.includes('tax') || h.includes('gst'));

        if (nameIdx === -1) {
          toast.error('CSV must have a column containing "Name" or "Item Name"');
          return;
        }

        const parsedProducts = [];
        for (let i = 1; i < rows.length; i++) {
          const row = rows[i];
          if (row.length === 0 || (row.length === 1 && row[0] === '')) continue;

          // Helper to extract cell values safely
          const val = (idx) => (idx !== -1 && row[idx] !== undefined) ? row[idx].trim() : '';

          const name = val(nameIdx);
          if (!name) continue; // Name is required by backend

          const sku = skuIdx !== -1 ? val(skuIdx) : '';
          const scope_of_work = scopeIdx !== -1 ? val(scopeIdx) : '';
          const unit = unitIdx !== -1 ? val(unitIdx) : 'Nos';
          
          // Clean standard rates like "Rs. 1,200" or "$65" to clean floats
          const rawPrice = val(priceIdx);
          const default_unit_price = priceIdx !== -1 ? parseFloat(rawPrice.replace(/[^0-9.]/g, '')) || 0 : 0;
          
          const tax_category = taxIdx !== -1 ? val(taxIdx) : '18% GST';

          parsedProducts.push({
            sku,
            name,
            scope_of_work,
            unit,
            default_unit_price,
            tax_category
          });
        }

        if (parsedProducts.length === 0) {
          toast.error('No valid products found in CSV');
          return;
        }

        const loadToast = toast.loading(`Importing ${parsedProducts.length} items...`);
        try {
          await productsApi.bulkCreate(parsedProducts);
          toast.success(`Successfully imported ${parsedProducts.length} items!`, { id: loadToast });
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
      "Item Code (SKU),Item Name,Scope of Work,UOM,Standard Rate,Tax Category\n" +
      "CAM-001,Dome Camera 2MP,Installation and testing of Dome camera,Nos,1200,18% GST\n" +
      "CAB-002,CAT6 Cable Layout,Laying and channeling cables,Mtr,65,18% GST\n" +
      "LBS-003,Professional Services,System configuration and commissioning,Job,5000,18% GST\n";

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'vedavakya_product_import_template.csv');
    document.body.appendChild(link);
    link.click();
    link.remove();
    toast.success('Template downloaded! Populate your data and import.');
  };

  const filtered = products.filter(p =>
    `${p.sku} ${p.name}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="animate-fade-in" style={{ width: '100%', margin: '0 auto', paddingBottom: 40 }}>

      <div className="page-header">
        <div>
          <h1>Item Master</h1>
          <p style={{ color: 'var(--color-text-muted)', fontSize: 13, marginTop: 3 }}>
            {products.length} item{products.length !== 1 ? 's' : ''} in catalog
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
            <Plus size={16} /> Add Item
          </button>
        </div>
      </div>


      <div className="card">
        <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ position: 'relative', flex: 1, maxWidth: 320 }}>
            <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }} />
            <input placeholder="Search items…" value={search} onChange={e => setSearch(e.target.value)} style={{ paddingLeft: 32, fontSize: 13 }} />
          </div>
        </div>

        {loading ? (
          <div style={{ padding: 40, textAlign: 'center', color: 'var(--color-text-muted)' }}>Loading…</div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon"><Package size={28} /></div>
            <h3 style={{ marginBottom: 6 }}>{search ? 'No results' : 'Empty catalog'}</h3>
            <p style={{ fontSize: 13, marginBottom: 16 }}>
              {search ? 'Try a different search.' : 'Add your products and services to the catalog to speed up quoting.'}
            </p>
            {!search && <button onClick={openNew} className="btn btn-primary btn-sm"><Plus size={14} /> Add Item</button>}
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Item Code</th>
                <th>Item Name & Scope</th>
                <th>UOM</th>
                <th style={{ textAlign: 'right' }}>Standard Rate</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(p => (
                <tr key={p.id}>
                  <td data-label="Item Code" style={{ fontFamily: 'monospace', fontWeight: 600, fontSize: 12, color: 'var(--color-text-muted)' }}>
                    {p.sku || '—'}
                  </td>
                  <td data-label="Name">
                    <div style={{ fontWeight: 600, marginBottom: p.scope_of_work ? 4 : 0 }}>{p.name}</div>
                    {p.scope_of_work && (
                      <div style={{ fontSize: 12, color: 'var(--color-text-muted)', maxWidth: 400 }}>{p.scope_of_work}</div>
                    )}
                  </td>
                  <td data-label="UOM">
                    <span style={{
                      display: 'inline-block', padding: '2px 10px', borderRadius: 99,
                      background: 'var(--color-surface-2)', border: '1px solid var(--color-border)',
                      fontSize: 12, fontWeight: 600, color: 'var(--color-text-muted)',
                    }}>{p.unit}</span>
                  </td>
                  <td data-label="Rate" style={{ textAlign: 'right', fontWeight: 700, color: 'var(--color-text)' }}>
                    ₹{parseFloat(p.default_unit_price || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </td>
                  <td className="td-actions" style={{ textAlign: 'right' }}>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 4 }}>
                      <button onClick={() => openEdit(p)} className="btn-icon"><Edit size={14} /></button>
                      <button onClick={() => handleDelete(p.id)} className="btn-icon danger"><Trash2 size={14} /></button>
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
