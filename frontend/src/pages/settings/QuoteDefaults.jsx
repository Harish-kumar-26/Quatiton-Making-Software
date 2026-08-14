import { useEffect, useState } from 'react';
import { Save, FileText } from 'lucide-react';
import toast from 'react-hot-toast';
import { settingsApi } from '../../api/client';

export default function QuoteDefaults() {
  const [form, setForm] = useState({ subjects_list: '', default_terms: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    settingsApi.get()
      .then(r => { 
        setForm(r.data); 
        setLoading(false); 
      })
      .catch(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try { 
      await settingsApi.update(form); 
      toast.success('Quotation defaults saved'); 
    } catch { 
      toast.error('Failed to save settings'); 
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div style={{ padding: 40, color: 'var(--color-text-muted)' }}>Loading...</div>;

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      
      <div className="card">
        <div className="section-header" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <FileText size={16} color="var(--color-primary)" />
          Content Defaults
        </div>
        <div style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 24 }}>
          
          <div className="field-row">
            <label className="field-label">Predefined Subjects (Comma separated)</label>
            <textarea 
              rows={4} 
              value={form.subjects_list || ''} 
              onChange={e => setForm({...form, subjects_list: e.target.value})} 
              placeholder="Supply & Installation of IP CCTV, AMC for Network..." 
            />
            <p style={{ fontSize: 12, color: 'var(--color-text-xmuted)', marginTop: 4 }}>
              These will appear in the quick-select dropdown when creating a new quotation.
            </p>
          </div>
          
          <div className="field-row">
            <label className="field-label">Default Terms & Conditions</label>
            <textarea 
              rows={8} 
              value={form.default_terms || ''} 
              onChange={e => setForm({...form, default_terms: e.target.value})} 
              placeholder="Enter standard warranty, delivery, and payment terms..." 
            />
            <p style={{ fontSize: 12, color: 'var(--color-text-xmuted)', marginTop: 4 }}>
              This text is automatically appended to the end of every new quotation.
            </p>
          </div>

        </div>
      </div>



      <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: 8 }}>
        <button onClick={handleSave} disabled={saving} className="btn btn-primary">
          <Save size={16} /> {saving ? 'Saving...' : 'Save Defaults'}
        </button>
      </div>

    </div>
  );
}
