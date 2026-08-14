import { useEffect, useState } from 'react';
import { Save, Hash, Settings, Eye, Info, Sparkles, Sliders } from 'lucide-react';
import toast from 'react-hot-toast';
import { settingsApi } from '../../api/client';

export default function SequenceSettings() {
  const [form, setForm] = useState({
    quote_prefix: 'QT',
    quote_start_number: 1,
    quote_digit_count: 3,
    quote_include_year: true,
    quote_numbering_type: 'Automatic',
    quote_renumber_frequency: 'Never',
    quote_embed_year: 'no',
    quote_year_separator: '-',
    quote_year_position: 'prefix',
    quote_suffix: '',
    quote_fix_length: false,
    quote_padding_char: '0',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    settingsApi.get()
      .then(r => {
        const d = r.data;
        // Map quote_include_year to quote_embed_year if it was true and embed_year is no (legacy compatibility)
        let embedYearValue = d.quote_embed_year || 'no';
        if (embedYearValue === 'no' && d.quote_include_year === true) {
          embedYearValue = 'calendar_4';
        }
        
        setForm({
          quote_prefix: d.quote_prefix ?? 'QT',
          quote_start_number: d.quote_start_number ?? 1,
          quote_digit_count: d.quote_digit_count ?? 3,
          quote_include_year: d.quote_include_year !== false,
          quote_numbering_type: d.quote_numbering_type || 'Automatic',
          quote_renumber_frequency: d.quote_renumber_frequency || 'Never',
          quote_embed_year: embedYearValue,
          quote_year_separator: d.quote_year_separator || '-',
          quote_year_position: d.quote_year_position || 'prefix',
          quote_suffix: d.quote_suffix || '',
          quote_fix_length: d.quote_fix_length ?? false,
          quote_padding_char: d.quote_padding_char || '0',
        });
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const buildPreview = () => {
    const prefix = form.quote_prefix || '';
    const suffix = form.quote_suffix || '';
    const startNum = form.quote_start_number || 1;
    const digitCount = form.quote_digit_count || 3;
    const padChar = form.quote_padding_char || '0';
    const fixLength = form.quote_fix_length;

    // Format number part
    let numStr = String(startNum);
    if (fixLength) {
      const charToUse = padChar.length > 0 ? padChar[0] : '0';
      numStr = numStr.padStart(digitCount, charToUse);
    }

    if (form.quote_embed_year === 'no') {
      return `${prefix}${numStr}${suffix}`;
    }

    // Determine year string
    const today = new Date();
    const year = today.getFullYear();
    const month = today.getMonth() + 1; // 1-12

    let yearStr = '';
    if (form.quote_embed_year === 'calendar_4') {
      yearStr = String(year);
    } else if (form.quote_embed_year === 'calendar_2') {
      yearStr = String(year).slice(-2);
    } else if (form.quote_embed_year === 'fy') {
      if (month >= 4) {
        const y1 = String(year).slice(-2);
        const y2 = String(year + 1).slice(-2);
        yearStr = `${y1}-${y2}`;
      } else {
        const y1 = String(year - 1).slice(-2);
        const y2 = String(year).slice(-2);
        yearStr = `${y1}-${y2}`;
      }
    }

    const sep = form.quote_year_separator || '';

    if (form.quote_year_position === 'prefix') {
      return `${prefix}${yearStr}${sep}${numStr}${suffix}`;
    } else {
      return `${prefix}${numStr}${sep}${yearStr}${suffix}`;
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      // Sync legacy quote_include_year value for safety
      const payload = {
        ...form,
        quote_include_year: form.quote_embed_year !== 'no',
      };
      await settingsApi.update(payload);
      toast.success('Voucher Numbering configuration saved!');
    } catch {
      toast.error('Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div style={{ padding: 40, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 12, color: 'var(--color-text-muted)' }}>
        <div className="spinner" style={{ width: 24, height: 24, border: '3px solid var(--color-border)', borderTopColor: 'var(--color-primary)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
        <span>Loading Voucher Numbering configuration...</span>
      </div>
    );
  }

  const isAuto = form.quote_numbering_type === 'Automatic';

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 24, paddingBottom: 40 }}>
      
      {/* Live Sample Preview Panel */}
      <div className="card" style={{ 
        background: 'linear-gradient(135deg, var(--color-primary-light) 0%, rgba(255, 255, 255, 0.4) 100%)', 
        border: '1.5px solid var(--color-primary)',
        boxShadow: '0 8px 30px rgba(var(--color-primary-rgb), 0.08)',
        borderRadius: 16,
        padding: 24,
        position: 'relative',
        overflow: 'hidden'
      }}>
        <div style={{ position: 'absolute', right: -20, top: -20, opacity: 0.06, color: 'var(--color-primary)' }}>
          <Sparkles size={160} />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', position: 'relative', zIndex: 1 }}>
          <span style={{ 
            display: 'inline-flex', 
            alignItems: 'center', 
            gap: 6, 
            fontSize: 10, 
            fontWeight: 800, 
            color: 'var(--color-primary)', 
            textTransform: 'uppercase', 
            letterSpacing: '0.15em', 
            background: 'rgba(var(--color-primary-rgb), 0.1)', 
            padding: '4px 10px', 
            borderRadius: 100,
            marginBottom: 12
          }}>
            <Eye size={12} />
            Live Preview
          </span>
          <h2 style={{ fontSize: 13, color: 'var(--color-text-muted)', fontWeight: 500, margin: 0 }}>
            Sample Voucher Format ({form.quote_numbering_type})
          </h2>
          <div style={{ 
            fontSize: 32, 
            fontWeight: 900, 
            color: 'var(--color-primary)', 
            fontFamily: 'monospace', 
            letterSpacing: '0.05em', 
            marginTop: 10,
            textShadow: '0 2px 4px rgba(0,0,0,0.05)',
            background: 'var(--color-bg)',
            padding: '12px 32px',
            borderRadius: 12,
            border: '1px solid var(--color-border)',
            display: 'inline-block'
          }}>
            {isAuto ? buildPreview() : 'Custom Input (Manual)'}
          </div>
          <p style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 12, maxWidth: 500, marginInline: 'auto' }}>
            {isAuto 
              ? 'This is how your next reference number will be auto-generated based on the settings below.'
              : 'Quotations will have an empty text box allowing you to enter reference numbers manually during creation.'
            }
          </p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, alignItems: 'flex-start' }}>
        
        {/* Card 1: General Numbering Method */}
        <div className="card" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div className="section-header" style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 15, fontWeight: 700, borderBottom: '1px solid var(--color-border)', paddingBottom: 12, marginBottom: 4 }}>
            <Sliders size={18} color="var(--color-primary)" />
            Numbering Settings
          </div>

          <div className="field-row">
            <label className="field-label" style={{ fontWeight: 600 }}>Method of Voucher Numbering</label>
            <select
              value={form.quote_numbering_type}
              onChange={e => setForm({ ...form, quote_numbering_type: e.target.value })}
              style={{ padding: '10px 12px', fontSize: 14 }}
            >
              <option value="Automatic">Automatic (Recommended)</option>
              <option value="Manual">Manual</option>
            </select>
          </div>

          {!isAuto && (
            <div style={{ 
              display: 'flex', 
              gap: 12, 
              padding: 16, 
              background: 'rgba(245, 158, 11, 0.08)', 
              borderRadius: 10, 
              border: '1px solid rgba(245, 158, 11, 0.2)',
              marginTop: 8
            }}>
              <Info size={20} color="#d97706" style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <h4 style={{ fontSize: 13, fontWeight: 600, color: '#d97706', margin: 0 }}>Manual Numbering Validation</h4>
                <p style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 4, marginBottom: 0, lineHeight: '1.4' }}>
                  When Manual is selected, you will be able to type custom reference numbers directly in the Quote Builder. The system prevents duplicates automatically to ensure data integrity.
                </p>
              </div>
            </div>
          )}

          {isAuto && (
            <>
              <div className="field-row">
                <label className="field-label" style={{ fontWeight: 600 }}>Renumbering Frequency</label>
                <select
                  value={form.quote_renumber_frequency}
                  onChange={e => setForm({ ...form, quote_renumber_frequency: e.target.value })}
                  style={{ padding: '10px 12px', fontSize: 14 }}
                >
                  <option value="Never">Never (Infinite Increment)</option>
                  <option value="Yearly">Yearly (Resets on New Year)</option>
                  <option value="Monthly">Monthly (Resets on New Month)</option>
                </select>
                <p style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 4 }}>
                  Determine when the sequential counter should automatically reset to your starting number.
                </p>
              </div>

              <div className="field-row">
                <label className="field-label" style={{ fontWeight: 600 }}>Embed Year in Voucher No.</label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 4 }}>
                  {[
                    { val: 'no', label: 'Not Required' },
                    { val: 'calendar_4', label: 'Required (YYYY)' },
                    { val: 'calendar_2', label: 'Required (YY)' },
                    { val: 'fy', label: 'Required (FY e.g., 26-27)' },
                  ].map(opt => (
                    <label 
                      key={opt.val} 
                      style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        gap: 8, 
                        cursor: 'pointer', 
                        fontSize: 13,
                        padding: '10px 12px',
                        background: form.quote_embed_year === opt.val ? 'var(--color-primary-light)' : 'var(--color-bg)',
                        border: form.quote_embed_year === opt.val ? '1.5px solid var(--color-primary)' : '1px solid var(--color-border)',
                        borderRadius: 8,
                        transition: 'all 0.15s'
                      }}
                    >
                      <input
                        type="radio"
                        name="quote_embed_year"
                        checked={form.quote_embed_year === opt.val}
                        onChange={() => setForm({ ...form, quote_embed_year: opt.val })}
                        style={{ margin: 0 }}
                      />
                      <span style={{ fontWeight: form.quote_embed_year === opt.val ? 600 : 400 }}>{opt.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {form.quote_embed_year !== 'no' && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginTop: 8 }}>
                  <div className="field-row">
                    <label className="field-label">Year & Vch. No. Separator</label>
                    <select
                      value={form.quote_year_separator}
                      onChange={e => setForm({ ...form, quote_year_separator: e.target.value })}
                    >
                      <option value="-">Hyphen (-)</option>
                      <option value="/">Slash (/)</option>
                      <option value="\">Backslash (\)</option>
                      <option value=".">Dot (.)</option>
                      <option value="">None (Concatenated)</option>
                    </select>
                  </div>
                  <div className="field-row">
                    <label className="field-label">Year Placement</label>
                    <select
                      value={form.quote_year_position}
                      onChange={e => setForm({ ...form, quote_year_position: e.target.value })}
                    >
                      <option value="prefix">Embed before Number</option>
                      <option value="suffix">Embed after Number</option>
                    </select>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Card 2: Automatic Details */}
        <div className="card" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 20, minHeight: isAuto ? 400 : 'auto', opacity: isAuto ? 1 : 0.6, pointerEvents: isAuto ? 'auto' : 'none' }}>
          <div className="section-header" style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 15, fontWeight: 700, borderBottom: '1px solid var(--color-border)', paddingBottom: 12, marginBottom: 4 }}>
            <Settings size={18} color="var(--color-primary)" />
            Prefix, Suffix & Numeric Settings
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div className="field-row">
              <label className="field-label">Prefix Text</label>
              <input
                value={form.quote_prefix}
                onChange={e => setForm({ ...form, quote_prefix: e.target.value })}
                placeholder="e.g., JC/QU/ or QT-"
                style={{ fontFamily: 'monospace', fontWeight: 600 }}
              />
            </div>
            <div className="field-row">
              <label className="field-label">Suffix Text</label>
              <input
                value={form.quote_suffix}
                onChange={e => setForm({ ...form, quote_suffix: e.target.value })}
                placeholder="e.g., /DEPT"
                style={{ fontFamily: 'monospace', fontWeight: 600 }}
              />
            </div>
          </div>

          <div className="field-row">
            <label className="field-label">Starting Number</label>
            <input
              type="number"
              min="1"
              value={form.quote_start_number}
              onChange={e => setForm({ ...form, quote_start_number: parseInt(e.target.value) || 1 })}
              style={{ fontFamily: 'monospace', fontWeight: 600 }}
            />
          </div>

          <div style={{ 
            border: '1px solid var(--color-border)', 
            borderRadius: 10, 
            padding: 16, 
            background: 'var(--color-bg-light)', 
            display: 'flex', 
            flexDirection: 'column', 
            gap: 16 
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-text)', cursor: 'pointer' }}>
                Fix Length of Numeric Part?
              </label>
              <div 
                onClick={() => setForm({ ...form, quote_fix_length: !form.quote_fix_length })}
                style={{
                  width: 44,
                  height: 24,
                  borderRadius: 12,
                  background: form.quote_fix_length ? 'var(--color-primary)' : '#cbd5e1',
                  position: 'relative',
                  cursor: 'pointer',
                  transition: 'background 0.2s'
                }}
              >
                <div style={{
                  width: 18,
                  height: 18,
                  borderRadius: '50%',
                  background: '#ffffff',
                  position: 'absolute',
                  top: 3,
                  left: form.quote_fix_length ? 23 : 3,
                  transition: 'left 0.2s',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.2)'
                }} />
              </div>
            </div>

            {form.quote_fix_length && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, borderTop: '1px solid var(--color-border)', paddingTop: 16 }}>
                <div className="field-row">
                  <label className="field-label">Total Padding Length</label>
                  <select
                    value={form.quote_digit_count}
                    onChange={e => setForm({ ...form, quote_digit_count: parseInt(e.target.value) })}
                  >
                    <option value={2}>2 digits (e.g., 01)</option>
                    <option value={3}>3 digits (e.g., 001)</option>
                    <option value={4}>4 digits (e.g., 0001)</option>
                    <option value={5}>5 digits (e.g., 00001)</option>
                  </select>
                </div>
                <div className="field-row">
                  <label className="field-label">Padding Character</label>
                  <input
                    value={form.quote_padding_char}
                    onChange={e => setForm({ ...form, quote_padding_char: e.target.value })}
                    maxLength={1}
                    style={{ fontFamily: 'monospace', textAlign: 'center', fontWeight: 600 }}
                  />
                </div>
              </div>
            )}
          </div>
        </div>

      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: 12, borderTop: '1px solid var(--color-border)', gap: 12 }}>
        <button onClick={handleSave} disabled={saving} className="btn btn-primary" style={{ padding: '12px 24px', borderRadius: 10, display: 'inline-flex', alignItems: 'center', gap: 8, fontWeight: 600 }}>
          <Save size={18} /> {saving ? 'Saving Configurations...' : 'Save Sequence Settings'}
        </button>
      </div>

    </div>
  );
}
