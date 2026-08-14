import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Save, ArrowLeft, Package } from 'lucide-react';
import toast from 'react-hot-toast';
import { productsApi } from '../api/client';

const EMPTY = { sku: '', name: '', scope_of_work: '', default_unit_price: 0, unit: 'Nos', tax_category: '18% GST' };

export default function ProductForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY);
  const [loading, setLoading] = useState(id != null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (id) {
      productsApi.get(id)
        .then(r => setForm(r.data))
        .catch(() => {
          toast.error('Failed to load item');
          navigate('/products');
        })
        .finally(() => setLoading(false));
    }
  }, [id, navigate]);

  const handleSave = async () => {
    if (!form.name) {
      toast.error('Item name is required');
      return;
    }
    
    setSaving(true);
    try {
      if (id) {
        await productsApi.update(id, form);
        toast.success('Item updated');
      } else {
        await productsApi.create(form);
        toast.success('Item created');
      }
      navigate('/products');
    } catch {
      toast.error('Failed to save item');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div style={{ padding: 40, textAlign: 'center', color: 'var(--color-text-muted)' }}>Loading...</div>;

  return (
    <div className="animate-fade-in" style={{ paddingBottom: 60 }}>
      {/* Page Header */}
      <div className="page-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button onClick={() => navigate('/products')} className="btn-icon" style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)' }}>
            <ArrowLeft size={16} />
          </button>
          <div>
            <h1>{id ? 'Edit Catalog Item' : 'New Catalog Item'}</h1>
            <p style={{ color: 'var(--color-text-muted)', fontSize: 13, marginTop: 4 }}>
              {id ? `Editing details for ${form.name}` : 'Enter details for the new product or service below.'}
            </p>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          <button onClick={() => navigate('/products')} className="btn btn-secondary">
            Cancel
          </button>
          <button onClick={handleSave} disabled={saving} className="btn btn-primary">
            <Save size={16} /> {saving ? 'Saving...' : 'Save Item'}
          </button>
        </div>
      </div>

      <div className="card" style={{ maxWidth: 800 }}>
        <div className="section-header" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Package size={16} color="var(--color-primary)" />
          Item Details
        </div>
        <div style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 20 }}>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 20 }}>
            <div className="field-row">
              <label className="field-label">SKU / Item Code</label>
              <input 
                value={form.sku} 
                onChange={e => setForm({ ...form, sku: e.target.value })} 
                placeholder="e.g. CAM-001" 
              />
            </div>
            
            <div className="field-row">
              <label className="field-label">Tax Category</label>
              <input 
                value={form.tax_category || ''} 
                onChange={e => setForm({ ...form, tax_category: e.target.value })} 
                placeholder="e.g. 18% GST" 
              />
            </div>
          </div>

          <div className="field-row">
            <label className="field-label">Item Name *</label>
            <input 
              value={form.name} 
              onChange={e => setForm({ ...form, name: e.target.value })} 
              placeholder="e.g. IP Dome Camera 2MP" 
            />
          </div>
          
          <div className="field-row">
            <label className="field-label">Scope of Work</label>
            <textarea 
              rows={4} 
              value={form.scope_of_work} 
              onChange={e => setForm({ ...form, scope_of_work: e.target.value })} 
              placeholder="This text is automatically added to the Scope section in the quote..." 
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
            <div className="field-row">
              <label className="field-label">Unit of Measurement (UoM)</label>
              <select 
                value={form.unit} 
                onChange={e => setForm({ ...form, unit: e.target.value })}
              >
                <option value="Nos">Nos</option>
                <option value="Job">Job</option>
                <option value="Mtr">Mtr</option>
                <option value="Roll">Roll</option>
                <option value="Lump Sum">Lump Sum</option>
                <option value="Pair">Pair</option>
                <option value="Set">Set</option>
                <option value="Box">Box</option>
              </select>
            </div>

            <div className="field-row">
              <label className="field-label">Default Unit Price (₹)</label>
              <input 
                type="number" 
                min="0" 
                step="0.01"
                value={form.default_unit_price} 
                onChange={e => setForm({ ...form, default_unit_price: parseFloat(e.target.value) || 0 })} 
              />
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
