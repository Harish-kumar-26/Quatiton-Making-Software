import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Save, X, ArrowLeft, Users, Building, ShieldAlert } from 'lucide-react';
import toast from 'react-hot-toast';
import { clientsApi } from '../api/client';

const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Goa', 'Gujarat', 'Haryana',
  'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur',
  'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu',
  'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal', 'Delhi', 'Jammu and Kashmir',
  'Ladakh', 'Chandigarh', 'Puducherry'
];

const STATE_CODES = {
  'Jammu and Kashmir': '01', 'Himachal Pradesh': '02', 'Punjab': '03', 'Chandigarh': '04',
  'Uttarakhand': '05', 'Haryana': '06', 'Delhi': '07', 'Rajasthan': '08', 'Uttar Pradesh': '09',
  'Bihar': '10', 'Sikkim': '11', 'Arunachal Pradesh': '12', 'Nagaland': '13', 'Manipur': '14',
  'Mizoram': '15', 'Tripura': '16', 'Meghalaya': '17', 'Assam': '18', 'West Bengal': '19',
  'Jharkhand': '20', 'Odisha': '21', 'Chhattisgarh': '22', 'Madhya Pradesh': '23', 'Gujarat': '24',
  'Maharashtra': '27', 'Karnataka': '29', 'Goa': '30', 'Kerala': '32', 'Tamil Nadu': '33',
  'Puducherry': '34', 'Telangana': '36', 'Andhra Pradesh': '37', 'Ladakh': '38'
};

const EMPTY = {
  company: '',
  name: '',
  email: '',
  phone: '',
  address: '',
  contact_person: '',
  city: '',
  state_name: '',
  state_code: '',
  gst_no: ''
};

export default function ClientForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY);
  const [loading, setLoading] = useState(id != null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (id) {
      clientsApi.get(id)
        .then(r => setForm({ ...EMPTY, ...r.data }))
        .catch(() => {
          toast.error('Failed to load customer');
          navigate('/clients');
        })
        .finally(() => setLoading(false));
    }
  }, [id, navigate]);

  const handleGstNoChange = (value) => {
    const val = value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 15);
    const updated = { ...form, gst_no: val };
    
    // Auto-detect state if first 2 digits match a known state code
    if (val.length >= 2) {
      const code = val.slice(0, 2);
      const matchedState = Object.keys(STATE_CODES).find(k => STATE_CODES[k] === code);
      if (matchedState) {
        updated.state_name = matchedState;
        updated.state_code = code;
      }
    }
    setForm(updated);
  };

  const handleStateChange = (stateName) => {
    const code = STATE_CODES[stateName] || '';
    const updated = { ...form, state_name: stateName, state_code: code };
    
    // If GST No is empty or doesn't match the new state code, prepopulate with the new state code
    if (code && (!form.gst_no || form.gst_no.slice(0, 2) !== code)) {
      updated.gst_no = code;
    }
    setForm(updated);
  };

  const handleSave = async () => {
    if (!form.company && !form.name) {
      toast.error('Company Name or Contact Name is required');
      return;
    }
    
    setSaving(true);
    try {
      if (id) {
        await clientsApi.update(id, form);
        toast.success('Customer updated');
      } else {
        await clientsApi.create(form);
        toast.success('Customer created');
      }
      navigate('/clients');
    } catch {
      toast.error('Failed to save customer');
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
          <button onClick={() => navigate('/clients')} className="btn-icon" style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)' }}>
            <ArrowLeft size={16} />
          </button>
          <div>
            <h1>{id ? 'Edit Customer' : 'New Customer'}</h1>
            <p style={{ color: 'var(--color-text-muted)', fontSize: 13, marginTop: 4 }}>
              {id ? `Editing details for ${form.company || form.name}` : 'Enter details for the new customer below.'}
            </p>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          <button onClick={() => navigate('/clients')} className="btn btn-secondary">
            Cancel
          </button>
          <button onClick={handleSave} disabled={saving} className="btn btn-primary">
            <Save size={16} /> {saving ? 'Saving...' : 'Save Customer'}
          </button>
        </div>
      </div>

      <div className="card" style={{ maxWidth: 800 }}>
        <div className="section-header" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Users size={16} color="var(--color-primary)" />
          Customer Information
        </div>
        <div style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 20 }}>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 20 }}>
            <div className="field-row">
              <label className="field-label">Company Name *</label>
              <input 
                value={form.company || ''} 
                onChange={e => setForm({ ...form, company: e.target.value })} 
                placeholder="e.g. Acme Technologies" 
              />
            </div>
            <div className="field-row">
              <label className="field-label">Primary Contact Person</label>
              <input 
                value={form.name || ''} 
                onChange={e => setForm({ ...form, name: e.target.value })} 
                placeholder="e.g. John Doe" 
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 20 }}>
            <div className="field-row">
              <label className="field-label">Explicit Contact Person / Attention To</label>
              <input 
                value={form.contact_person || ''} 
                onChange={e => setForm({ ...form, contact_person: e.target.value })} 
                placeholder="e.g. Mr. John Doe (Director)" 
              />
            </div>
            <div className="field-row">
              <label className="field-label">GST / Tax Registration Number (GSTIN)</label>
              <input 
                value={form.gst_no || ''} 
                onChange={e => handleGstNoChange(e.target.value)} 
                placeholder="e.g. 27AAAAA0000A1Z5" 
                style={{ textTransform: 'uppercase', fontFamily: 'monospace', letterSpacing: '1px' }}
              />
            </div>
          </div>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 20 }}>
            <div className="field-row">
              <label className="field-label">Email Address</label>
              <input 
                type="email" 
                value={form.email || ''} 
                onChange={e => setForm({ ...form, email: e.target.value })} 
                placeholder="contact@company.com" 
              />
            </div>
            
            <div className="field-row">
              <label className="field-label">Phone Number</label>
              <input 
                value={form.phone || ''} 
                onChange={e => setForm({ ...form, phone: e.target.value })} 
                placeholder="+91 99999 99999" 
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 20 }}>
            <div className="field-row">
              <label className="field-label">City</label>
              <input 
                value={form.city || ''} 
                onChange={e => setForm({ ...form, city: e.target.value })} 
                placeholder="e.g. Mumbai" 
              />
            </div>
            
            <div className="field-row">
              <label className="field-label">State / Region</label>
              <select 
                value={form.state_name || ''} 
                onChange={e => handleStateChange(e.target.value)}
              >
                <option value="">-- Select State --</option>
                {INDIAN_STATES.map(st => (
                  <option key={st} value={st}>{st} ({STATE_CODES[st] || 'N/A'})</option>
                ))}
              </select>
            </div>
          </div>
          
          <div className="field-row">
            <label className="field-label">Billing Address</label>
            <textarea 
              rows={3} 
              value={form.address || ''} 
              onChange={e => setForm({ ...form, address: e.target.value })} 
              placeholder="Building No, Street, Road, PIN Code..." 
            />
          </div>

        </div>
      </div>
    </div>
  );
}
