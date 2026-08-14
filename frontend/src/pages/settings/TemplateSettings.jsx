import { useEffect, useState } from 'react';
import { Save, Palette, Layout, Building2, FileText, Type } from 'lucide-react';
import toast from 'react-hot-toast';
import { templateApi } from '../../api/client';

const THEMES = [
  { id: 'professional', label: 'Professional', color: '#4F46E5' },
  { id: 'classic', label: 'Classic', color: '#1E40AF' },
  { id: 'minimal', label: 'Minimal', color: '#111827' },
  { id: 'corporate', label: 'Corporate', color: '#065F46' },
  { id: 'bold', label: 'Bold', color: '#B91C1C' },
];

const PRESET_COLORS = [
  '#4F46E5', '#312E81', '#1E40AF', '#065F46',
  '#B91C1C', '#92400E', '#111827', '#0F766E',
];

const FONTS = ['Inter', 'Outfit', 'Roboto', 'Poppins', 'DM Sans', 'Nunito', 'Helvetica'];

// PDF-compatible fonts (registered in the PDF engine)
const PDF_FONTS = ['Helvetica-Bold', 'Helvetica', 'Lucida Fax Bold', 'Lucida Fax'];

function Toggle({ label, desc, checked, onChange }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid var(--color-border)' }}>
      <div>
        <div style={{ fontWeight: 600, fontSize: 14, color: 'var(--color-text)' }}>{label}</div>
        {desc && <div style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 2 }}>{desc}</div>}
      </div>
      <button
        onClick={() => onChange(!checked)}
        style={{
          width: 44, height: 24, borderRadius: 12, border: 'none', cursor: 'pointer',
          background: checked ? 'var(--color-primary)' : 'var(--color-border)',
          position: 'relative', transition: 'background 0.2s', flexShrink: 0,
        }}
      >
        <span style={{
          position: 'absolute', top: 3, left: checked ? 22 : 3, width: 18, height: 18,
          borderRadius: '50%', background: '#fff', transition: 'left 0.2s',
          boxShadow: '0 1px 4px rgba(0,0,0,0.2)',
        }} />
      </button>
    </div>
  );
}

export default function TemplateSettings() {
  const [config, setConfig] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    templateApi.get().then(r => setConfig(r.data)).catch(() => toast.error('Failed to load template settings'));
  }, []);

  const set = (key, value) => setConfig(c => ({ ...c, [key]: value }));

  const handleSave = async () => {
    setSaving(true);
    try {
      await templateApi.update(config);
      toast.success('Template settings saved!');
    } catch {
      toast.error('Failed to save');
    } finally {
      setSaving(false);
    }
  };

  if (!config) return <div style={{ padding: 40, textAlign: 'center', color: 'var(--color-text-muted)' }}>Loading…</div>;

  return (
    <div className="animate-fade-in" style={{ paddingBottom: 60 }}>
      <div className="page-header">
        <div>
          <h1>Quotation Template</h1>
          <p style={{ color: 'var(--color-text-muted)', fontSize: 13, marginTop: 4 }}>
            Customize what appears on your generated PDF quotations
          </p>
        </div>
        <button onClick={handleSave} disabled={saving} className="btn btn-primary">
          <Save size={15} /> {saving ? 'Saving…' : 'Save Template'}
        </button>
      </div>

      <div className="template-settings-grid">
        <style>{`
          .template-settings-grid {
            display: grid;
            grid-template-columns: 1fr;
            gap: 24px;
            align-items: start;
          }
          @media (min-width: 1024px) {
            .template-settings-grid {
              grid-template-columns: repeat(2, 1fr);
            }
          }
        `}</style>

        {/* Theme */}
        <div className="card" style={{ margin: 0 }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Palette size={16} color="var(--color-primary)" />
            <span style={{ fontWeight: 700, fontSize: 14 }}>Theme &amp; Colors</span>
          </div>
          <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 20 }}>
            {/* Quick theme presets */}
            <div>
              <label className="field-label">Quick Theme</label>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 8 }}>
                {THEMES.map(t => (
                  <button
                    key={t.id}
                    onClick={() => set('theme_name', t.id) & set('primary_color', t.color)}
                    style={{
                      padding: '6px 14px', borderRadius: 20, fontSize: 13, fontWeight: 600, cursor: 'pointer',
                      border: `2px solid ${config.theme_name === t.id ? t.color : 'var(--color-border)'}`,
                      background: config.theme_name === t.id ? t.color : 'transparent',
                      color: config.theme_name === t.id ? '#fff' : 'var(--color-text)',
                      transition: 'all 0.15s',
                    }}
                  >{t.label}</button>
                ))}
              </div>
            </div>

            {/* Primary color picker */}
            <div className="field-row">
              <label className="field-label">Primary Color</label>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                {PRESET_COLORS.map(c => (
                  <button
                    key={c}
                    onClick={() => set('primary_color', c)}
                    style={{
                      width: 26, height: 26, borderRadius: '50%', background: c, border: 'none', cursor: 'pointer',
                      outline: config.primary_color === c ? `3px solid ${c}` : 'none',
                      outlineOffset: 2, transition: 'outline 0.15s', flexShrink: 0,
                    }}
                  />
                ))}
                <input
                  type="color"
                  value={config.primary_color || '#4F46E5'}
                  onChange={e => set('primary_color', e.target.value)}
                  style={{ width: 36, height: 32, border: '1px solid var(--color-border)', borderRadius: 6, cursor: 'pointer', padding: 2, background: 'var(--color-surface-2)', flexShrink: 0 }}
                  title="Custom color"
                />
                <input
                  type="text"
                  className="form-input"
                  value={config.primary_color || '#4F46E5'}
                  onChange={e => set('primary_color', e.target.value)}
                  style={{ width: 110, fontFamily: 'monospace', fontSize: 13 }}
                  placeholder="#4F46E5"
                />
              </div>
            </div>

            {/* Accent / Header color */}
            <div className="field-row">
              <label className="field-label">Accent / Header Color</label>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                {PRESET_COLORS.map(c => (
                  <button
                    key={c}
                    onClick={() => set('accent_color', c)}
                    style={{
                      width: 26, height: 26, borderRadius: '50%', background: c, border: 'none', cursor: 'pointer',
                      outline: config.accent_color === c ? `3px solid ${c}` : 'none',
                      outlineOffset: 2, transition: 'outline 0.15s', flexShrink: 0,
                    }}
                  />
                ))}
                <input
                  type="color"
                  value={config.accent_color || '#312E81'}
                  onChange={e => set('accent_color', e.target.value)}
                  style={{ width: 36, height: 32, border: '1px solid var(--color-border)', borderRadius: 6, cursor: 'pointer', padding: 2, background: 'var(--color-surface-2)', flexShrink: 0 }}
                  title="Custom accent color"
                />
                <input
                  type="text"
                  className="form-input"
                  value={config.accent_color || '#312E81'}
                  onChange={e => set('accent_color', e.target.value)}
                  style={{ width: 110, fontFamily: 'monospace', fontSize: 13 }}
                  placeholder="#312E81"
                />
              </div>
            </div>

            {/* Live preview chip */}
            <div style={{ padding: '12px 16px', borderRadius: 10, background: (config.primary_color || '#4F46E5') + '15', border: `1.5px solid ${config.primary_color || '#4F46E5'}40`, display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ width: 36, height: 36, borderRadius: 8, background: config.primary_color || '#4F46E5', flexShrink: 0 }} />
              <div>
                <div style={{ fontWeight: 700, fontSize: 13, color: config.primary_color || '#4F46E5' }}>QUOTATION</div>
                <div style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>Primary: {config.primary_color || '#4F46E5'} · Accent: {config.accent_color || '#312E81'}</div>
              </div>
              <div style={{ marginLeft: 'auto', display: 'flex', gap: 6, alignItems: 'center' }}>
                <div style={{ width: 20, height: 20, borderRadius: '50%', background: config.primary_color || '#4F46E5' }} title="Primary" />
                <div style={{ width: 20, height: 20, borderRadius: '50%', background: config.accent_color || '#312E81' }} title="Accent" />
              </div>
            </div>
          </div>
        </div>


        {/* Sections */}
        <div className="card" style={{ margin: 0 }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Layout size={16} color="var(--color-primary)" />
            <span style={{ fontWeight: 700, fontSize: 14 }}>Document Sections</span>
          </div>
          <div style={{ padding: '0 20px' }}>
            <Toggle label="Company Logo" desc="Show your uploaded logo in the header" checked={config.show_logo} onChange={v => set('show_logo', v)} />
            <Toggle label="Salutation" desc="e.g. Dear Sir/Madam," checked={config.show_salutation} onChange={v => set('show_salutation', v)} />
            <Toggle label="Introduction Paragraph" desc="Opening text below the salutation" checked={config.show_introduction} onChange={v => set('show_introduction', v)} />
            <Toggle label="Scope of Work" desc="Auto-generated from product catalog + custom scope" checked={config.show_scope_of_work} onChange={v => set('show_scope_of_work', v)} />
            <Toggle label="Signature Block" desc="Customer signature and authorized signatory" checked={config.show_signature_block} onChange={v => set('show_signature_block', v)} />
            <Toggle label="Bank Details" desc="Show bank account information" checked={config.show_bank_details} onChange={v => set('show_bank_details', v)} />
          </div>
        </div>

        {/* BOQ Table Columns */}
        <div className="card" style={{ margin: 0 }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', gap: 8 }}>
            <FileText size={16} color="var(--color-primary)" />
            <span style={{ fontWeight: 700, fontSize: 14 }}>BOQ Table Columns</span>
          </div>
          <div style={{ padding: '0 20px' }}>
            <Toggle label="SKU / Item Code Column" desc="Show the product SKU alongside each item" checked={config.boq_show_sku} onChange={v => set('boq_show_sku', v)} />
            <Toggle label="Scope Column" desc="Show per-item scope text in the BOQ" checked={config.boq_show_scope} onChange={v => set('boq_show_scope', v)} />
            <Toggle label="Tax / GST Column" desc="Show individual tax rate per line item" checked={config.boq_show_tax} onChange={v => set('boq_show_tax', v)} />
          </div>
        </div>

        {/* Bank Details + Footer */}
        <div className="card" style={{ margin: 0 }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Building2 size={16} color="var(--color-primary)" />
            <span style={{ fontWeight: 700, fontSize: 14 }}>Bank Details &amp; Footer</span>
          </div>
          <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div className="field-row">
                <label className="field-label">Bank Name</label>
                <input value={config.bank_name} onChange={e => set('bank_name', e.target.value)} placeholder="HDFC Bank" />
              </div>
              <div className="field-row">
                <label className="field-label">Account Number</label>
                <input value={config.bank_account_no} onChange={e => set('bank_account_no', e.target.value)} placeholder="1234567890" />
              </div>
              <div className="field-row">
                <label className="field-label">IFSC Code</label>
                <input value={config.bank_ifsc} onChange={e => set('bank_ifsc', e.target.value)} placeholder="HDFC0001234" />
              </div>
              <div className="field-row">
                <label className="field-label">Branch</label>
                <input value={config.bank_branch} onChange={e => set('bank_branch', e.target.value)} placeholder="Connaught Place, Delhi" />
              </div>
            </div>
            <div className="field-row">
              <label className="field-label">PDF Footer Text</label>
              <input value={config.footer_text} onChange={e => set('footer_text', e.target.value)} placeholder="Thank you for your business!" />
            </div>
          </div>
        </div>

        {/* Layout & Formatting Controls */}
        <div className="card" style={{ margin: 0 }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Palette size={16} color="var(--color-primary)" />
            <span style={{ fontWeight: 700, fontSize: 14 }}>Layout &amp; Formatting</span>
          </div>
          <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div className="field-row">
                <label className="field-label">Default Validity Period</label>
                <select value={config.validity_days || 7} onChange={e => set('validity_days', parseInt(e.target.value))}>
                  <option value={7}>7 Days</option>
                  <option value={15}>15 Days</option>
                  <option value={30}>30 Days</option>
                  <option value={45}>45 Days</option>
                  <option value={60}>60 Days</option>
                  <option value={90}>90 Days</option>
                </select>
              </div>
              <div className="field-row">
                <label className="field-label">Date Display Format</label>
                <select value={config.date_format || 'DD-MM-YYYY'} onChange={e => set('date_format', e.target.value)}>
                  <option value="DD-MM-YYYY">DD-MM-YYYY (e.g. 19-05-2026)</option>
                  <option value="DD/MM/YYYY">DD/MM/YYYY (e.g. 19/05/2026)</option>
                  <option value="MM/DD/YYYY">MM/DD/YYYY (e.g. 05/19/2026)</option>
                  <option value="DD MMM YYYY">DD MMM YYYY (e.g. 19 May 2026)</option>
                  <option value="D MMMM YYYY">D MMMM YYYY (e.g. 19 May 2026)</option>
                  <option value="YYYY-MM-DD">YYYY-MM-DD (e.g. 2026-05-19)</option>
                </select>
              </div>
              <div className="field-row">
                <label className="field-label">Max Auto-Scope Items</label>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={config.scope_max_items || 6}
                  onChange={e => set('scope_max_items', parseInt(e.target.value) || 6)}
                  placeholder="6"
                />
              </div>
            </div>
            <div style={{ marginTop: 8 }}>
              <Toggle
                label="Bold Company Name"
                desc="Use Helvetica-Bold for the company name in header"
                checked={config.company_name_bold !== false}
                onChange={v => set('company_name_bold', v)}
              />
              <Toggle
                label="Show A4 Page Frame Border"
                desc="Draw a clean, subtle thin border outline around the A4 page margin"
                checked={config.show_page_border !== false}
                onChange={v => set('show_page_border', v)}
              />
              <Toggle
                label="Show Top Accent Line"
                desc="Render a solid primary colored thin bar at the very top edge of the A4 page border"
                checked={config.show_top_border || false}
                onChange={v => set('show_top_border', v)}
              />
            </div>
          </div>
        </div>

        {/* Advanced Typography & Styling Settings */}
        <div className="card" style={{ margin: 0, gridColumn: 'span 1' }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Palette size={16} color="var(--color-primary)" />
            <span style={{ fontWeight: 700, fontSize: 14 }}>Advanced PDF Typography &amp; Styling</span>
          </div>
          <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 20 }}>
            {/* Header Layout Choice */}
            <div className="field-row">
              <label className="field-label">Header Layout Style</label>
              <select value={config.header_style || 'classic_left_right'} onChange={e => set('header_style', e.target.value)}>
                <option value="classic_left_right">Classic Left/Right Layout (Name Left, QUOTATION Right)</option>
                <option value="centered">Centered Layout (Centered Company Name &amp; details)</option>
              </select>
              <p style={{ fontSize: 11, color: 'var(--color-text-muted)', marginTop: 4 }}>
                Classic Left/Right places company details left and quotation metadata right. Centered places all details in the middle.
              </p>
            </div>

            <hr style={{ border: 'none', borderTop: '1px solid var(--color-border)', margin: '5px 0' }} />

            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              {/* Company Name */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, padding: 12, borderRadius: 8, border: '1px solid var(--color-border)' }}>
                <span style={{ fontWeight: 700, fontSize: 13, color: 'var(--color-text)' }}>Company Name (Header)</span>
                
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                  <div className="field-row">
                    <label className="field-label">Font Family</label>
                    <select value={config.comp_name_font || 'Helvetica-Bold'} onChange={e => set('comp_name_font', e.target.value)}>
                      <option value="Lucida Fax-Bold">Lucida Fax (Bold)</option>
                      <option value="Lucida Fax">Lucida Fax (Regular)</option>
                      <option value="Lucida Fax-Italic">Lucida Fax (Italic)</option>
                      <option value="Helvetica-Bold">Helvetica (Bold)</option>
                      <option value="Helvetica">Helvetica (Regular)</option>
                      <option value="Times-Bold">Times (Bold)</option>
                      <option value="Times-Roman">Times (Regular)</option>
                      <option value="Courier-Bold">Courier (Bold)</option>
                      <option value="Courier">Courier (Regular)</option>
                    </select>
                  </div>
                  <div className="field-row">
                    <label className="field-label">Font Size (pt)</label>
                    <input type="number" min={8} max={36} step={0.5} value={config.comp_name_size || 18} onChange={e => set('comp_name_size', parseFloat(e.target.value) || 18)} />
                  </div>
                </div>
                
                <div className="field-row">
                  <label className="field-label">Font Color</label>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <input type="color" value={config.comp_name_color || '#2563eb'} onChange={e => set('comp_name_color', e.target.value)} style={{ width: 44, height: 28, border: 'none', borderRadius: 4, cursor: 'pointer', padding: 0 }} />
                    <span style={{ fontSize: 12, fontFamily: 'monospace', color: 'var(--color-text-muted)' }}>{config.comp_name_color || '#2563eb'}</span>
                  </div>
                </div>
              </div>

              {/* Subject Heading */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, padding: 12, borderRadius: 8, border: '1px solid var(--color-border)' }}>
                <span style={{ fontWeight: 700, fontSize: 13, color: 'var(--color-text)' }}>Subject Line</span>
                
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                  <div className="field-row">
                    <label className="field-label">Font Family</label>
                    <select value={config.subject_font || 'Helvetica-Bold'} onChange={e => set('subject_font', e.target.value)}>
                      <option value="Lucida Fax-Bold">Lucida Fax (Bold)</option>
                      <option value="Lucida Fax">Lucida Fax (Regular)</option>
                      <option value="Lucida Fax-Italic">Lucida Fax (Italic)</option>
                      <option value="Helvetica-Bold">Helvetica (Bold)</option>
                      <option value="Helvetica">Helvetica (Regular)</option>
                      <option value="Times-Bold">Times (Bold)</option>
                      <option value="Times-Roman">Times (Regular)</option>
                      <option value="Courier-Bold">Courier (Bold)</option>
                      <option value="Courier">Courier (Regular)</option>
                    </select>
                  </div>
                  <div className="field-row">
                    <label className="field-label">Font Size (pt)</label>
                    <input type="number" min={6} max={24} step={0.5} value={config.subject_size || 11} onChange={e => set('subject_size', parseFloat(e.target.value) || 11)} />
                  </div>
                </div>
                
                <div className="field-row">
                  <label className="field-label">Font Color</label>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <input type="color" value={config.subject_color || '#0f172a'} onChange={e => set('subject_color', e.target.value)} style={{ width: 44, height: 28, border: 'none', borderRadius: 4, cursor: 'pointer', padding: 0 }} />
                    <span style={{ fontSize: 12, fontFamily: 'monospace', color: 'var(--color-text-muted)' }}>{config.subject_color || '#0f172a'}</span>
                  </div>
                </div>
              </div>

              {/* Scope of Work Heading */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, padding: 12, borderRadius: 8, border: '1px solid var(--color-border)' }}>
                <span style={{ fontWeight: 700, fontSize: 13, color: 'var(--color-text)' }}>Scope of Work Heading</span>
                
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                  <div className="field-row">
                    <label className="field-label">Font Family</label>
                    <select value={config.scope_heading_font || 'Helvetica-Bold'} onChange={e => set('scope_heading_font', e.target.value)}>
                      <option value="Lucida Fax-Bold">Lucida Fax (Bold)</option>
                      <option value="Lucida Fax">Lucida Fax (Regular)</option>
                      <option value="Lucida Fax-Italic">Lucida Fax (Italic)</option>
                      <option value="Helvetica-Bold">Helvetica (Bold)</option>
                      <option value="Helvetica">Helvetica (Regular)</option>
                      <option value="Times-Bold">Times (Bold)</option>
                      <option value="Times-Roman">Times (Regular)</option>
                      <option value="Courier-Bold">Courier (Bold)</option>
                      <option value="Courier">Courier (Regular)</option>
                    </select>
                  </div>
                  <div className="field-row">
                    <label className="field-label">Font Size (pt)</label>
                    <input type="number" min={6} max={24} step={0.5} value={config.scope_heading_size || 10.5} onChange={e => set('scope_heading_size', parseFloat(e.target.value) || 10.5)} />
                  </div>
                </div>
                
                <div className="field-row">
                  <label className="field-label">Font Color</label>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <input type="color" value={config.scope_heading_color || '#0f172a'} onChange={e => set('scope_heading_color', e.target.value)} style={{ width: 44, height: 28, border: 'none', borderRadius: 4, cursor: 'pointer', padding: 0 }} />
                    <span style={{ fontSize: 12, fontFamily: 'monospace', color: 'var(--color-text-muted)' }}>{config.scope_heading_color || '#0f172a'}</span>
                  </div>
                </div>
              </div>

              {/* Other Headings */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, padding: 12, borderRadius: 8, border: '1px solid var(--color-border)' }}>
                <span style={{ fontWeight: 700, fontSize: 13, color: 'var(--color-text)' }}>Other Headings (Terms, Bank, etc.)</span>
                
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                  <div className="field-row">
                    <label className="field-label">Font Family</label>
                    <select value={config.heading_font || 'Helvetica-Bold'} onChange={e => set('heading_font', e.target.value)}>
                      <option value="Lucida Fax-Bold">Lucida Fax (Bold)</option>
                      <option value="Lucida Fax">Lucida Fax (Regular)</option>
                      <option value="Lucida Fax-Italic">Lucida Fax (Italic)</option>
                      <option value="Helvetica-Bold">Helvetica (Bold)</option>
                      <option value="Helvetica">Helvetica (Regular)</option>
                      <option value="Times-Bold">Times (Bold)</option>
                      <option value="Times-Roman">Times (Regular)</option>
                      <option value="Courier-Bold">Courier (Bold)</option>
                      <option value="Courier">Courier (Regular)</option>
                    </select>
                  </div>
                  <div className="field-row">
                    <label className="field-label">Font Size (pt)</label>
                    <input type="number" min={6} max={24} step={0.5} value={config.heading_size || 10.5} onChange={e => set('heading_size', parseFloat(e.target.value) || 10.5)} />
                  </div>
                </div>
                
                <div className="field-row">
                  <label className="field-label">Font Color</label>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <input type="color" value={config.heading_color || '#0f172a'} onChange={e => set('heading_color', e.target.value)} style={{ width: 44, height: 28, border: 'none', borderRadius: 4, cursor: 'pointer', padding: 0 }} />
                    <span style={{ fontSize: 12, fontFamily: 'monospace', color: 'var(--color-text-muted)' }}>{config.heading_color || '#0f172a'}</span>
                  </div>
                </div>
              </div>

              {/* Body & Table Typography */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, padding: 12, borderRadius: 8, border: '1px solid var(--color-border)' }}>
                <span style={{ fontWeight: 700, fontSize: 13, color: 'var(--color-text)' }}>Body &amp; Table Typography</span>
                
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
                  <div className="field-row">
                    <label className="field-label" style={{ fontSize: 11 }}>Body Font Size (pt)</label>
                    <input type="number" min={6} max={20} step={0.5} value={config.body_text_size || 9} onChange={e => set('body_text_size', parseFloat(e.target.value) || 9)} />
                  </div>
                  <div className="field-row">
                    <label className="field-label" style={{ fontSize: 11 }}>Table Cell Size (pt)</label>
                    <input type="number" min={6} max={20} step={0.5} value={config.table_cell_size || 8.5} onChange={e => set('table_cell_size', parseFloat(e.target.value) || 8.5)} />
                  </div>
                  <div className="field-row">
                    <label className="field-label" style={{ fontSize: 11 }}>Table Header Size (pt)</label>
                    <input type="number" min={6} max={20} step={0.5} value={config.table_header_size || 9} onChange={e => set('table_header_size', parseFloat(e.target.value) || 9)} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ── CARD 6: Powered By Branding (PDF Engine) ── */}
        <div className="card" style={{ margin: 0, gridColumn: '1 / -1' }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Type size={16} color="var(--color-primary)" />
            <span style={{ fontWeight: 700, fontSize: 14 }}>Powered By Branding</span>
            <span style={{ marginLeft: 8, fontSize: 11, fontWeight: 600, color: 'var(--color-primary)', background: 'var(--color-primary-light)', borderRadius: 6, padding: '2px 8px' }}>PDF Engine Only</span>
          </div>
          <div style={{ padding: 20 }}>
            <p style={{ color: 'var(--color-text-muted)', fontSize: 13, marginBottom: 16 }}>
              Customize the <strong>"Powered By"</strong> text that appears in the <strong>PDF footer</strong>. These settings are saved to the PDF Template and applied directly by the PDF engine — not the sidebar.
            </p>

            {/* Row 1: Text + Font + Size + Color + Align */}
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1.5fr 0.7fr 1fr 1fr', gap: 16, alignItems: 'end' }}>
              {/* Text */}
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--color-text-muted)', marginBottom: 6 }}>POWERED BY TEXT</label>
                <input
                  type="text"
                  className="form-input"
                  value={config.powered_by_text ?? 'Powered by Vedavakya'}
                  onChange={e => set('powered_by_text', e.target.value)}
                  placeholder="e.g. Powered by Vedavakya"
                />
              </div>

              {/* Font Family */}
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--color-text-muted)', marginBottom: 6 }}>FONT FAMILY</label>
                <select className="form-input" value={config.powered_by_font ?? 'Helvetica-Bold'} onChange={e => set('powered_by_font', e.target.value)}>
                  {PDF_FONTS.map(f => <option key={f} value={f}>{f}</option>)}
                </select>
              </div>

              {/* Font Size */}
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--color-text-muted)', marginBottom: 6 }}>SIZE (pt)</label>
                <input
                  type="number"
                  className="form-input"
                  min={6} max={36}
                  value={config.powered_by_size ?? 18}
                  onChange={e => set('powered_by_size', Number(e.target.value))}
                />
              </div>

              {/* Font Color */}
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--color-text-muted)', marginBottom: 6 }}>FONT COLOR</label>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <input
                    type="color"
                    value={config.powered_by_color ?? '#94a3b8'}
                    onChange={e => set('powered_by_color', e.target.value)}
                    style={{ width: 40, height: 38, borderRadius: 8, border: '1px solid var(--color-border)', cursor: 'pointer', padding: 2, background: 'var(--color-surface-2)', flexShrink: 0 }}
                  />
                  <input
                    type="text"
                    className="form-input"
                    value={config.powered_by_color ?? '#94a3b8'}
                    onChange={e => set('powered_by_color', e.target.value)}
                    style={{ fontFamily: 'monospace', minWidth: 0 }}
                  />
                </div>
              </div>

              {/* Alignment */}
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--color-text-muted)', marginBottom: 6 }}>ALIGNMENT</label>
                <select className="form-input" value={config.powered_by_align ?? 'right'} onChange={e => set('powered_by_align', e.target.value)}>
                  <option value="left">Left</option>
                  <option value="center">Center</option>
                  <option value="right">Right</option>
                </select>
              </div>
            </div>

            {/* PDF Preview */}
            <div style={{ marginTop: 20 }}>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--color-text-muted)', marginBottom: 8 }}>PDF PREVIEW</label>
              <div style={{
                padding: '10px 18px',
                borderRadius: 8,
                background: '#ffffff',
                border: '1px solid var(--color-border)',
                fontSize: Math.min(config.powered_by_size ?? 18, 18),
                fontFamily: 'sans-serif',
                fontWeight: (config.powered_by_font ?? 'Helvetica-Bold').includes('Bold') ? 700 : 400,
                color: config.powered_by_color ?? '#94a3b8',
                minHeight: 48,
                display: 'flex',
                alignItems: 'center',
                justifyContent: (config.powered_by_align ?? 'right') === 'center' ? 'center'
                               : (config.powered_by_align ?? 'right') === 'left' ? 'flex-start'
                               : 'flex-end',
              }}>
                {config.powered_by_text ?? 'Powered by Vedavakya'}
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}


