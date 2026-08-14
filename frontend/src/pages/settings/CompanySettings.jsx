import { useEffect, useState, useRef } from 'react';
import { Save, Upload, Building, Image as ImageIcon, CheckCircle, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { settingsApi } from '../../api/client';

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

export default function CompanySettings() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    mobile: '',
    mobile2: '',
    gst_no: '',
    pan_no: '',
    city: '',
    state_name: '',
    state_code: '',
    address: '',
    default_salutation: 'Dear Sir/Madam',
    contact_person: ''
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [logoUrl, setLogoUrl] = useState(null);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef();

  useEffect(() => {
    settingsApi.get()
      .then(r => {
        setForm({
          name: '',
          email: '',
          mobile: '',
          mobile2: '',
          gst_no: '',
          pan_no: '',
          city: '',
          state_name: '',
          state_code: '',
          address: '',
          default_salutation: 'Dear Sir/Madam',
          contact_person: '',
          ...r.data
        });
        if (r.data.logo_path) {
          // Convert absolute path to served URL
          const filename = r.data.logo_path.split(/[\\/]/).pop();
          setLogoUrl(`/uploads/${filename}`);
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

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

    // Auto-detect PAN from characters 3 to 12
    if (val.length >= 12) {
      updated.pan_no = val.slice(2, 12);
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
    setSaving(true);
    try {
      await settingsApi.update(form);
      toast.success('Company profile saved!');
    } catch {
      toast.error('Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file (PNG, JPG, etc.)');
      return;
    }
    setUploading(true);
    try {
      await settingsApi.uploadLogo(file);
      // Show preview immediately
      const url = URL.createObjectURL(file);
      setLogoUrl(url);
      toast.success('Logo uploaded successfully!');
      // Re-fetch to get the saved path
      const r = await settingsApi.get();
      setForm(r.data);
    } catch {
      toast.error('Failed to upload logo');
    } finally {
      setUploading(false);
    }
  };

  const removeLogo = async () => {
    try {
      await settingsApi.update({ ...form, logo_path: '' });
      setLogoUrl(null);
      setForm(f => ({ ...f, logo_path: '' }));
      toast.success('Logo removed');
    } catch {
      toast.error('Failed to remove logo');
    }
  };

  if (loading) return <div style={{ padding: 40, color: 'var(--color-text-muted)' }}>Loading...</div>;

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>

      {/* Company Profile */}
      <div className="card">
        <div className="section-header" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Building size={16} color="var(--color-primary)" />
          Company Profile
        </div>
        <div style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="field-row">
            <label className="field-label">Company Name *</label>
            <input value={form.name || ''} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g. Acme Corporation" />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
            <div className="field-row">
              <label className="field-label">Email Address</label>
              <input type="email" value={form.email || ''} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="contact@company.com" />
            </div>
            <div className="field-row">
              <label className="field-label">Mobile / Phone 1</label>
              <input value={form.mobile || ''} onChange={e => setForm({ ...form, mobile: e.target.value })} placeholder="+91 99999 99999" />
            </div>
            <div className="field-row">
              <label className="field-label">Mobile / Phone 2 (optional)</label>
              <input value={form.mobile2 || ''} onChange={e => setForm({ ...form, mobile2: e.target.value })} placeholder="+91 88888 88888" />
            </div>
            <div className="field-row">
              <label className="field-label">Authorized Signatory (Person Name)</label>
              <input value={form.contact_person || ''} onChange={e => setForm({ ...form, contact_person: e.target.value })} placeholder="e.g. Surjit Kumar" />
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
            <div className="field-row">
              <label className="field-label">GST / Tax Registration Number (GSTIN)</label>
              <input value={form.gst_no || ''} onChange={e => handleGstNoChange(e.target.value)} placeholder="e.g. 27AAAAA0000A1Z5" style={{ textTransform: 'uppercase', fontFamily: 'monospace', letterSpacing: '1px' }} />
            </div>
            <div className="field-row">
              <label className="field-label">Income Tax Permanent Account Number (PAN)</label>
              <input value={form.pan_no || ''} onChange={e => setForm({ ...form, pan_no: e.target.value.toUpperCase().slice(0, 10) })} placeholder="e.g. AAAAA0000A" style={{ textTransform: 'uppercase', fontFamily: 'monospace', letterSpacing: '1px' }} />
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
            <div className="field-row">
              <label className="field-label">City</label>
              <input value={form.city || ''} onChange={e => setForm({ ...form, city: e.target.value })} placeholder="e.g. Mumbai" />
            </div>
            <div className="field-row">
              <label className="field-label">State / Union Territory</label>
              <select value={form.state_name || ''} onChange={e => handleStateChange(e.target.value)}>
                <option value="">-- Select State --</option>
                {INDIAN_STATES.map(st => (
                  <option key={st} value={st}>{st} ({STATE_CODES[st] || 'N/A'})</option>
                ))}
              </select>
            </div>
          </div>
          <div className="field-row">
            <label className="field-label">Registered Address</label>
            <textarea rows={3} value={form.address || ''} onChange={e => setForm({ ...form, address: e.target.value })} placeholder="Enter complete office address..." />
          </div>
          <div className="field-row">
            <label className="field-label">Default Salutation</label>
            <select value={form.default_salutation || 'Dear Sir/Madam'} onChange={e => setForm({ ...form, default_salutation: e.target.value })}>
              <option>Dear Sir/Madam,</option>
              <option>Dear Sir,</option>
              <option>Dear Madam,</option>
              <option>To Whom It May Concern,</option>
            </select>
          </div>
        </div>
      </div>

      {/* Logo Upload */}
      <div className="card">
        <div className="section-header" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <ImageIcon size={16} color="#059669" />
          Company Logo
        </div>
        <div style={{ padding: 24 }}>
          {logoUrl ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
              <div style={{ padding: 12, background: 'var(--color-surface-2)', borderRadius: 10, border: '1px solid var(--color-border)' }}>
                <img src={logoUrl} alt="Company Logo" style={{ maxHeight: 80, maxWidth: 200, objectFit: 'contain', display: 'block' }} />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#059669', fontSize: 13, fontWeight: 600 }}>
                  <CheckCircle size={16} /> Logo uploaded
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button className="btn btn-secondary" style={{ fontSize: 13 }} onClick={() => fileRef.current?.click()} disabled={uploading}>
                    <Upload size={14} /> Replace Logo
                  </button>
                  <button className="btn" style={{ fontSize: 13, color: '#EF4444', border: '1px solid #FCA5A5', background: '#FFF5F5' }} onClick={removeLogo}>
                    <X size={14} /> Remove
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <label
              style={{
                display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10,
                padding: '32px 24px', borderRadius: 12, border: '2px dashed var(--color-border)',
                color: uploading ? 'var(--color-primary)' : 'var(--color-text-muted)',
                cursor: 'pointer', transition: 'all 0.15s', background: 'var(--color-surface-2)',
              }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--color-primary)'; e.currentTarget.style.background = 'var(--color-primary-light)'; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--color-border)'; e.currentTarget.style.background = 'var(--color-surface-2)'; }}
              onClick={() => fileRef.current?.click()}
            >
              <Upload size={28} />
              <div>
                <div style={{ fontWeight: 600, fontSize: 14 }}>{uploading ? 'Uploading...' : 'Click to upload company logo'}</div>
                <div style={{ fontSize: 12, marginTop: 4 }}>PNG, JPG, SVG — recommended size: 400×120px</div>
              </div>
            </label>
          )}
          <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleLogoUpload} />
          <p style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 12 }}>
            Your logo appears in the header of all generated PDF quotations.
          </p>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: 8 }}>
        <button onClick={handleSave} disabled={saving} className="btn btn-primary">
          <Save size={16} /> {saving ? 'Saving...' : 'Save Company Profile'}
        </button>
      </div>

    </div>
  );
}
