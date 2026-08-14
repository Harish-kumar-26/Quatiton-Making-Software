/**
 * QuoteBuilder — Professional, dynamic quote creation
 * Sections: Header · Narrative · Items · Summary · Terms
 */
import { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { Save, Printer, Plus, Trash2, ArrowLeft, ChevronDown, Package } from 'lucide-react';
import toast from 'react-hot-toast';
import useQuoteStore from '../store/quoteStore';
import useAuthStore from '../store/authStore';
import { quotesApi, clientsApi, productsApi, settingsApi, templateApi } from '../api/client';

const UNITS = ['Nos', 'Job', 'Mtr', 'Roll', 'Lump Sum', 'Pair', 'Set', 'Box'];

export default function QuoteBuilder() {
  const { id } = useParams();
  const navigate = useNavigate();
  const store = useQuoteStore();
  const { role } = useAuthStore();

  const [clients,  setClients]  = useState([]);
  const [products, setProducts] = useState([]);
  const [settings, setSettings] = useState({});
  const [saving,   setSaving]   = useState(false);

  // Custom Item Modal States
  const [showItemModal, setShowItemModal] = useState(false);
  const [activeItemRowIdx, setActiveItemRowIdx] = useState(null);
  const [modalForm, setModalForm] = useState({
    name: '',
    sku: '',
    default_unit_price: '',
    unit: 'Nos',
    scope_of_work: '',
  });

  const handleSaveCustomItem = async () => {
    if (!modalForm.name.trim()) {
      toast.error('Item name is required');
      return;
    }
    try {
      const payload = {
        name: modalForm.name,
        sku: modalForm.sku || '',
        default_unit_price: parseFloat(modalForm.default_unit_price) || 0,
        unit: modalForm.unit,
        scope_of_work: modalForm.scope_of_work || '',
        tax_category: '18% GST',
      };
      const res = await productsApi.create(payload);
      toast.success('Added to Item Master catalog!');

      // Refresh product list
      const listRes = await productsApi.list();
      setProducts(listRes.data);

      // Auto-load it into the active row
      if (activeItemRowIdx !== null) {
        store.loadFromProduct(activeItemRowIdx, res.data);
      }

      setShowItemModal(false);
      setModalForm({ name: '', sku: '', default_unit_price: '', unit: 'Nos', scope_of_work: '' });
    } catch {
      toast.error('Failed to create catalog product');
    }
  };

  useEffect(() => {
    clientsApi.list().then(r => setClients(r.data)).catch(() => {});
    productsApi.list().then(r => setProducts(r.data)).catch(() => {});

    if (id) {
      settingsApi.get().then(r => setSettings(r.data)).catch(() => {});
      quotesApi.get(id).then(r => store.loadQuote(r.data)).catch(() => toast.error('Quotation not found'));
    } else {
      store.reset();
      quotesApi.nextRef().then(r => store.setField('ref_no', r.data.ref_no)).catch(() => {});

      // Fetch company defaults and template options for a new quotation
      Promise.all([settingsApi.get(), templateApi.get()])
        .then(([setRes, tplRes]) => {
          const sData = setRes.data;
          const tData = tplRes.data;
          setSettings(sData);

          const days = tData.validity_days || 7;
          const today = new Date();
          today.setDate(today.getDate() + days);
          const validDate = today.toISOString().split('T')[0];

          store.setField('valid_until', validDate);

          let terms = sData.default_terms || '';
          terms = terms.replace('{validity_days}', String(days));

          store.setField('terms_conditions', terms);
          store.setField('salutation', sData.default_salutation || 'Dear Sir/Madam,');
        })
        .catch(() => {});
    }
  }, [id]);

  const handleSave = async (submitForReview = false) => {
    if (!store.client_name) { toast.error('Client name is required'); return; }
    if (store.items.length === 0) { toast.error('Add at least one item'); return; }

    setSaving(true);
    try {
      const payload = {
        ref_no: store.ref_no,
        client_id: store.client_id,
        client_name: store.client_name,
        client_address: store.client_address,
        client_contact_person: store.client_contact_person || '',
        client_city: store.client_city || '',
        client_state_name: store.client_state_name || '',
        client_state_code: store.client_state_code || '',
        client_gst_no: store.client_gst_no || '',
        subject: store.subject,
        salutation: store.salutation,
        introduction: store.introduction,
        scope_of_work: '',
        custom_scope_of_work: store.custom_scope_of_work,
        gst_rate: parseFloat(store.gst_rate) || 18,
        terms_conditions: store.terms_conditions,
        valid_until: store.valid_until || null,
        status: 'PENDING_REVIEW',
        items: store.items.filter(i => i.particulars && i.particulars.trim() !== '').map((i, idx) => ({
          s_no: idx + 1, // recalculate s_no safely to avoid gaps
          particulars: i.particulars,
          description: i.description || '',
          scope_of_work: i.scope_of_work || '',
          unit: i.unit,
          qty: parseFloat(i.qty) || 0,
          unit_price: parseFloat(i.unit_price) || 0,
        })),
      };
      if (id) {
        await quotesApi.update(id, payload);
        toast.success('Quotation saved');
      } else {
        const res = await quotesApi.create(payload);
        toast.success(`Created & submitted for review: ${res.data.ref_no}`);
        navigate(`/quotes/${res.data.id}`);
      }
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to save');
    }
    setSaving(false);
  };

  const handlePrint = async () => {
    if (!id) { toast.error('Please save first'); return; }
    try {
      // Calculate filename matching the backend rule
      let rawParty = store.client_name || 'Client';
      let safeParty = rawParty.replace(/[^\w\s]/g, '').trim().replace(/\s+/g, '_');
      let refNo = store.ref_no || '';
      let refDigits = refNo.replace(/\D/g, '');
      let last4 = refDigits.length >= 4 ? refDigits.slice(-4) : refDigits.padStart(4, '0');
      let pdfFilename = `${safeParty}_${last4}.pdf`;

      // Branding settings come from PDF Template DB — no params needed
      const res = await quotesApi.downloadPdf(id, { open_on_server: false });
      
      const blob = new Blob([res.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      window.open(url, '_blank');
      
      toast.success('Quotation generated and saved to the output folder!');
    } catch {
      toast.error('Failed to generate document');
    }
  };

  const selectClient = (cid) => {
    const c = clients.find(cl => cl.id === parseInt(cid));
    if (c) store.setClient(c);
  };

  const selectProduct = (idx, pid) => {
    const p = products.find(pr => pr.id === parseInt(pid));
    if (p) store.loadFromProduct(idx, p);
  };

  const autoScopes     = store.items.map(i => i.scope_of_work).filter(Boolean);
  const subjectOptions = settings.subjects_list ? settings.subjects_list.split(',').map(s => s.trim()).filter(Boolean) : [];

  /* Style helpers */
  const S = {
    card: {
      background: 'var(--color-surface)',
      border: '1px solid var(--color-border)',
      borderRadius: 12,
      marginBottom: 16,
      overflow: 'hidden',
    },
    sectionHeader: {
      padding: '12px 20px',
      background: 'var(--color-surface-2)',
      borderBottom: '1px solid var(--color-border)',
      fontSize: 11,
      fontWeight: 700,
      letterSpacing: '0.07em',
      textTransform: 'uppercase',
      color: 'var(--color-text-muted)',
      display: 'flex',
      alignItems: 'center',
      gap: 8,
    },
    sectionBody: { padding: '20px 20px' },
    row: { display: 'flex', gap: 16, flexWrap: 'wrap' },
    col: (w = '100%') => ({ flex: `0 0 ${w}`, minWidth: 0 }),
  };

  return (
    <div className="animate-fade-in" style={{ width: '100%', margin: '0 auto', paddingBottom: 100 }}>

      {/* ── Page Title Bar ── */}
      <div className="qb-title-bar" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, marginBottom: 20, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Link to="/quotes" className="btn-icon" style={{ border: '1.5px solid var(--color-border)', background: 'var(--color-surface)' }}>
            <ArrowLeft size={16} />
          </Link>
          <div>
            <h1 style={{ fontSize: 20 }}>{id ? store.ref_no || 'Edit Quotation' : 'New Quotation'}</h1>
            {id && <div style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 2 }}>Edit &amp; update your quotation</div>}
          </div>
        </div>
        <div className="qb-title-actions" style={{ display: 'flex', gap: 10 }}>
          {id && (
            <button onClick={handlePrint} className="btn btn-secondary">
              <Printer size={15} /> Generate PDF
            </button>
          )}
          <button onClick={() => handleSave(false)} disabled={saving} className="btn btn-primary">
            <Save size={15} /> {saving ? 'Saving…' : 'Save Quotation'}
          </button>
        </div>
      </div>

      {/* ── SECTION 1: Client & Header ── */}
      <div style={S.card}>
        <div style={S.sectionHeader}>
          <span style={{ color: 'var(--color-primary)', fontWeight: 800 }}>01</span>
          Client & Header Details
        </div>
        <div style={S.sectionBody}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 16, marginBottom: 16 }}>
            <div className="field-row">
              <label className="field-label">Reference No.</label>
              <input 
                value={store.ref_no} 
                onChange={e => store.setField('ref_no', e.target.value)} 
                style={{ 
                  fontFamily: 'monospace', 
                  fontWeight: 600,
                  background: 'var(--color-bg)',
                  border: '1px solid var(--color-border)'
                }} 
                placeholder="Enter Ref No."
              />
            </div>
            <div className="field-row">
              <label className="field-label">Date</label>
              <input type="date" value={store.date} onChange={e => store.setField('date', e.target.value)} />
            </div>
            <div className="field-row">
              <label className="field-label">Valid Until</label>
              <input type="date" value={store.valid_until} onChange={e => store.setField('valid_until', e.target.value)} />
            </div>
          </div>

          <div className="qb-two-col" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div className="field-row">
              <label className="field-label">Customer</label>
              <select value={store.client_id || ''} onChange={e => selectClient(e.target.value)}>
                <option value="">— Select Customer —</option>
                {clients.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.company ? `${c.company} · ${c.name}` : c.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="field-row">
              <label className="field-label">Subject</label>
              <select
                value={subjectOptions.includes(store.subject) ? store.subject : (store.subject ? 'custom' : '')}
                onChange={e => {
                  const val = e.target.value;
                  if (val === 'custom') {
                    store.setField('subject', '');
                  } else {
                    store.setField('subject', val);
                  }
                }}
                style={{ marginBottom: 6 }}
              >
                <option value="">— Select Subject —</option>
                {subjectOptions.map((s, i) => (
                  <option key={i} value={s}>{s}</option>
                ))}
                <option value="custom">✦ Custom Subject (Type below)...</option>
              </select>
              {(!subjectOptions.includes(store.subject) || store.subject === '' || !store.subject) && (
                <input
                  value={store.subject || ''}
                  onChange={e => store.setField('subject', e.target.value)}
                  placeholder="Type custom subject here..."
                  style={{ marginTop: 4 }}
                />
              )}
            </div>
          </div>

          {store.client_address && (
            <>
              <div className="field-row" style={{ marginTop: 16 }}>
                <label className="field-label">Customer Address</label>
                <textarea
                  rows={2}
                  value={store.client_address}
                  onChange={e => store.setField('client_address', e.target.value)}
                />
              </div>

              {/* CRM Snapshot Overrides & Feedback */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: 16,
                marginTop: 16,
                padding: '16px',
                background: 'var(--color-surface-2)',
                borderRadius: 10,
                border: '1px solid var(--color-border)',
                animation: 'slide-down 0.2s ease-out'
              }}>
                <div className="field-row" style={{ margin: 0 }}>
                  <label className="field-label" style={{ fontSize: 10, letterSpacing: '0.05em', color: 'var(--color-text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>
                    Attention To
                  </label>
                  <input
                    style={{ fontSize: 13, height: 32, padding: '4px 8px', marginTop: 4 }}
                    value={store.client_contact_person || ''}
                    onChange={e => store.setField('client_contact_person', e.target.value)}
                    placeholder="Attn: Person / Dept"
                  />
                </div>

                <div className="field-row" style={{ margin: 0 }}>
                  <label className="field-label" style={{ fontSize: 10, letterSpacing: '0.05em', color: 'var(--color-text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>
                    City
                  </label>
                  <input
                    style={{ fontSize: 13, height: 32, padding: '4px 8px', marginTop: 4 }}
                    value={store.client_city || ''}
                    onChange={e => store.setField('client_city', e.target.value)}
                    placeholder="City"
                  />
                </div>

                <div className="field-row" style={{ margin: 0 }}>
                  <label className="field-label" style={{ fontSize: 10, letterSpacing: '0.05em', color: 'var(--color-text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>
                    GSTIN
                  </label>
                  <input
                    style={{ fontSize: 13, height: 32, padding: '4px 8px', fontFamily: 'monospace', fontWeight: 700, textTransform: 'uppercase', marginTop: 4, letterSpacing: '0.5px' }}
                    value={store.client_gst_no || ''}
                    onChange={e => {
                      const val = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 15);
                      store.setField('client_gst_no', val);
                      if (val.length >= 2) {
                        const code = val.slice(0, 2);
                        if (/^\d+$/.test(code)) {
                          store.setField('client_state_code', code);
                        }
                      }
                    }}
                    placeholder="GSTIN Number"
                    maxLength={15}
                  />
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* ── SECTION 2: Narrative ── */}
      <div style={S.card}>
        <div style={S.sectionHeader}>
          <span style={{ color: 'var(--color-primary)', fontWeight: 800 }}>02</span>
          Letter Narrative
        </div>
        <div style={S.sectionBody}>
          <div className="qb-narrative-grid" style={{ display: 'grid', gridTemplateColumns: '200px 1fr', gap: 16, marginBottom: 16 }}>
            <div className="field-row">
              <label className="field-label">Salutation</label>
              <select value={store.salutation} onChange={e => store.setField('salutation', e.target.value)}>
                <option>Dear Sir/Madam,</option>
                <option>Dear Sir,</option>
                <option>Dear Madam,</option>
                <option>To Whom It May Concern,</option>
              </select>
            </div>
            <div className="field-row">
              <label className="field-label">Introduction Paragraph</label>
              <textarea rows={2} value={store.introduction} onChange={e => store.setField('introduction', e.target.value)} />
            </div>
          </div>

          {/* Auto Scope */}
          <div style={{
            borderRadius: 8,
            border: '1.5px solid var(--color-primary-muted)',
            background: 'var(--color-primary-light)',
            padding: '12px 16px',
          }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--color-primary)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 8 }}>
              ✦ Auto-Generated Scope of Work
            </div>
            {autoScopes.length === 0 ? (
              <p style={{ fontSize: 13, color: 'var(--color-text-muted)', fontStyle: 'italic' }}>
                Add products to the Bill of Materials below — their scope will appear here automatically.
              </p>
            ) : (
              <ul style={{ paddingLeft: 20, margin: 0, fontSize: 13, color: 'var(--color-text)', lineHeight: 2 }}>
                {autoScopes.map((s, i) => <li key={i}>{s}</li>)}
              </ul>
            )}
          </div>

          <div className="field-row" style={{ marginTop: 12 }}>
            <label className="field-label">Additional Custom Scope (Optional)</label>
            <textarea rows={2} value={store.custom_scope_of_work} onChange={e => store.setField('custom_scope_of_work', e.target.value)} placeholder="Any extra scope specific to this quote…" />
          </div>
        </div>
      </div>

      {/* ── SECTION 3: Bill of Materials ── */}
      <div style={S.card}>
        <div style={{ ...S.sectionHeader, justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ color: 'var(--color-primary)', fontWeight: 800 }}>03</span>
            Bill of Materials
          </div>
          <button onClick={store.addItem} className="btn btn-sm btn-secondary">
            <Plus size={13} /> Add Row
          </button>
        </div>

        {/* ── DESKTOP TABLE (hidden on mobile via CSS) ── */}
        <div className="qb-bom-desktop">
          <div className="qb-bom-scroll" style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
              <thead style={{ background: 'var(--color-surface-2)', borderBottom: '1px solid var(--color-border)' }}>
                <tr>
                  {['#', 'Item / Description', 'Scope of Work', 'UOM', 'Qty', 'Rate (₹)', 'Amt (₹)', ''].map((h, i) => (
                    <th key={i} style={{
                      padding: '9px 12px', fontWeight: 700, fontSize: 11, letterSpacing: '0.05em',
                      textTransform: 'uppercase', color: 'var(--color-text-muted)', textAlign: i >= 4 ? 'right' : 'left',
                      whiteSpace: 'nowrap', borderRight: i < 7 ? '1px solid var(--color-border)' : 'none',
                    }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {store.items.map((item, idx) => (
                  <tr key={idx} style={{ borderBottom: '1px solid var(--color-border)', verticalAlign: 'top' }}>
                    <td style={{ padding: '8px 12px', borderRight: '1px solid var(--color-border)', width: 36, textAlign: 'center', color: 'var(--color-text-muted)', fontWeight: 600, paddingTop: 16 }}>
                      {item.s_no}
                    </td>
                    <td style={{ padding: '8px 12px', borderRight: '1px solid var(--color-border)', minWidth: 260 }}>
                      <div style={{ display: 'flex', gap: 6, marginBottom: 6 }}>
                        <select
                          onChange={e => selectProduct(idx, e.target.value)}
                          value=""
                          style={{ fontSize: 12, flex: 1, marginBottom: 0 }}
                        >
                          <option value="">+ Select from catalog…</option>
                          {products.map(p => (
                            <option key={p.id} value={p.id}>
                              {p.sku ? `[${p.sku}] ` : ''}{p.name}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() => { setActiveItemRowIdx(idx); setShowItemModal(true); }}
                          className="btn btn-secondary btn-sm"
                          style={{ padding: '4px 8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                          title="Add new item to catalog master"
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                      <input
                        value={item.particulars}
                        onChange={e => store.updateItem(idx, 'particulars', e.target.value)}
                        placeholder="Item name / description"
                      />
                    </td>
                    <td style={{ padding: '8px 12px', borderRight: '1px solid var(--color-border)', minWidth: 200 }}>
                      <textarea
                        rows={2}
                        value={item.scope_of_work}
                        onChange={e => store.updateItem(idx, 'scope_of_work', e.target.value)}
                        placeholder="Specific scope for this item…"
                        style={{ fontSize: 12, resize: 'none' }}
                      />
                    </td>
                    <td style={{ padding: '8px 12px', borderRight: '1px solid var(--color-border)', width: 90 }}>
                      <select value={item.unit} onChange={e => store.updateItem(idx, 'unit', e.target.value)} style={{ fontSize: 13 }}>
                        {UNITS.map(u => <option key={u}>{u}</option>)}
                      </select>
                    </td>
                    <td style={{ padding: '8px 12px', borderRight: '1px solid var(--color-border)', width: 80 }}>
                      <input
                        type="number"
                        value={item.qty}
                        onChange={e => store.updateItem(idx, 'qty', e.target.value)}
                        style={{ textAlign: 'right' }}
                      />
                    </td>
                    <td style={{ padding: '8px 12px', borderRight: '1px solid var(--color-border)', width: 110 }}>
                      <input
                        type="number"
                        value={item.unit_price}
                        onChange={e => store.updateItem(idx, 'unit_price', e.target.value)}
                        style={{ textAlign: 'right' }}
                      />
                    </td>
                    <td style={{ padding: '8px 12px', borderRight: '1px solid var(--color-border)', width: 110, textAlign: 'right', fontWeight: 600, paddingTop: 16 }}>
                      ₹{parseFloat(item.total_price || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                    <td style={{ padding: '8px 10px', textAlign: 'center', width: 40 }}>
                      <button onClick={() => store.removeItem(idx)} className="btn-icon danger" style={{ marginTop: 4 }}>
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* ── MOBILE CARDS (shown only on mobile via CSS) ── */}
        <div className="qb-bom-mobile">
          {store.items.length === 0 ? (
            <div style={{ padding: '32px 16px', textAlign: 'center', color: 'var(--color-text-muted)', fontSize: 13 }}>
              No items yet — tap <strong>Add Row</strong> above to begin.
            </div>
          ) : (
            store.items.map((item, idx) => (
              <div key={idx} style={{
                border: '1px solid var(--color-border)',
                borderRadius: 10,
                margin: '12px 12px 0',
                overflow: 'hidden',
                background: 'var(--color-surface)',
              }}>
                {/* Card header */}
                <div style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  padding: '8px 12px',
                  background: 'var(--color-surface-2)',
                  borderBottom: '1px solid var(--color-border)',
                }}>
                  <span style={{ fontSize: 11, fontWeight: 800, color: 'var(--color-primary)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                    Item #{item.s_no}
                  </span>
                  <button onClick={() => store.removeItem(idx)} className="btn-icon danger">
                    <Trash2 size={14} />
                  </button>
                </div>

                <div style={{ padding: '12px 12px 14px', display: 'flex', flexDirection: 'column', gap: 12 }}>

                  {/* Catalog picker */}
                  <div className="field-row">
                    <label className="field-label">Select from Catalog</label>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <select
                        onChange={e => selectProduct(idx, e.target.value)}
                        value=""
                        style={{ flex: 1, fontSize: 13 }}
                      >
                        <option value="">+ Pick from catalog…</option>
                        {products.map(p => (
                          <option key={p.id} value={p.id}>
                            {p.sku ? `[${p.sku}] ` : ''}{p.name}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => { setActiveItemRowIdx(idx); setShowItemModal(true); }}
                        className="btn btn-secondary btn-sm"
                        style={{ flexShrink: 0, padding: '6px 10px' }}
                        title="Add new item to catalog"
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                  </div>

                  {/* Item name */}
                  <div className="field-row">
                    <label className="field-label">Item Name / Description</label>
                    <input
                      value={item.particulars}
                      onChange={e => store.updateItem(idx, 'particulars', e.target.value)}
                      placeholder="Item name / description"
                    />
                  </div>

                  {/* Scope of work */}
                  <div className="field-row">
                    <label className="field-label">Scope of Work</label>
                    <textarea
                      rows={2}
                      value={item.scope_of_work}
                      onChange={e => store.updateItem(idx, 'scope_of_work', e.target.value)}
                      placeholder="Scope for this item…"
                      style={{ resize: 'none', fontSize: 13 }}
                    />
                  </div>

                  {/* UOM + Qty */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                    <div className="field-row">
                      <label className="field-label">UOM</label>
                      <select value={item.unit} onChange={e => store.updateItem(idx, 'unit', e.target.value)}>
                        {UNITS.map(u => <option key={u}>{u}</option>)}
                      </select>
                    </div>
                    <div className="field-row">
                      <label className="field-label">Quantity</label>
                      <input
                        type="number"
                        value={item.qty}
                        onChange={e => store.updateItem(idx, 'qty', e.target.value)}
                        style={{ textAlign: 'right' }}
                      />
                    </div>
                  </div>

                  {/* Rate + Amount */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                    <div className="field-row">
                      <label className="field-label">Rate (₹)</label>
                      <input
                        type="number"
                        value={item.unit_price}
                        onChange={e => store.updateItem(idx, 'unit_price', e.target.value)}
                        style={{ textAlign: 'right' }}
                      />
                    </div>
                    <div className="field-row">
                      <label className="field-label">Amount (₹)</label>
                      <div style={{
                        padding: '8px 12px', borderRadius: 4,
                        background: 'var(--color-primary-light)',
                        border: '1.5px solid var(--color-primary)',
                        textAlign: 'right', fontWeight: 800, fontSize: 14,
                        color: 'var(--color-primary)', lineHeight: '20px',
                        minHeight: 38, display: 'flex', alignItems: 'center', justifyContent: 'flex-end',
                      }}>
                        ₹{parseFloat(item.total_price || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </div>
                    </div>
                  </div>

                </div>
              </div>
            ))
          )}

          {/* Add row button at bottom of cards */}
          <div style={{ padding: '12px 12px 16px' }}>
            <button onClick={store.addItem} className="btn btn-secondary" style={{ width: '100%', justifyContent: 'center' }}>
              <Plus size={14} /> Add Another Item
            </button>
          </div>
        </div>

      </div>

      {/* ── SECTION 4 & 5: Summary + Terms ── */}
      <div className="qb-summary-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>

        {/* Financial Summary */}
        <div style={{ ...S.card, marginBottom: 0 }}>
          <div style={S.sectionHeader}>
            <span style={{ color: 'var(--color-primary)', fontWeight: 800 }}>04</span>
            Financial Summary
          </div>
          <div style={{ padding: '16px 20px' }}>
            <table style={{ width: '100%', fontSize: 14, borderCollapse: 'collapse' }}>
              <tbody>
                <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                  <td style={{ padding: '10px 0', color: 'var(--color-text-muted)' }}>Net Amount</td>
                  <td style={{ textAlign: 'right', fontWeight: 600, padding: '10px 0' }}>₹{parseFloat(store.subtotal || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                </tr>
                <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                  <td style={{ padding: '10px 0', color: 'var(--color-text-muted)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      GST
                      <select
                        value={store.gst_rate}
                        onChange={e => store.setGstRate(e.target.value)}
                        style={{ width: 70, fontSize: 13, padding: '2px 6px' }}
                      >
                        {[0, 5, 12, 18, 28].map(r => <option key={r} value={r}>{r}%</option>)}
                      </select>
                    </div>
                  </td>
                  <td style={{ textAlign: 'right', fontWeight: 600, padding: '10px 0' }}>₹{parseFloat(store.gst_amount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                </tr>
                <tr>
                  <td style={{ padding: '14px 0 0', fontWeight: 800, fontSize: 15 }}>Grand Total</td>
                  <td style={{
                    textAlign: 'right', fontWeight: 800, fontSize: 18, padding: '14px 0 0',
                    color: 'var(--color-primary)',
                  }}>
                    ₹{Math.round(store.gross_total || 0).toLocaleString('en-IN')}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Terms */}
        <div style={{ ...S.card, marginBottom: 0 }}>
          <div style={S.sectionHeader}>
            <span style={{ color: 'var(--color-primary)', fontWeight: 800 }}>05</span>
            Terms & Conditions
          </div>
          <div style={{ padding: '16px 20px' }}>
            <textarea
              rows={6}
              value={store.terms_conditions}
              onChange={e => store.setField('terms_conditions', e.target.value)}
              placeholder="Enter payment, warranty, and delivery terms…"
            />
          </div>
        </div>
      </div>

      {/* Mobile sticky save */}
      <div className="qb-mobile-save" style={{
        position: 'fixed', bottom: 0, left: 0, right: 0,
        background: 'var(--color-surface)', borderTop: '1px solid var(--color-border)',
        padding: '12px 16px', gap: 10, zIndex: 40,
        display: 'none',
      }}>
        <button onClick={handleSave} disabled={saving} className="btn btn-primary" style={{ flex: 1, justifyContent: 'center' }}>
          <Save size={16} /> {saving ? 'Saving…' : 'Save Quotation'}
        </button>
      </div>

      {/* Custom Catalog Item Creation Modal */}
      {showItemModal && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 1000,
          background: 'rgba(15, 23, 42, 0.65)', backdropFilter: 'blur(4px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16,
        }}>
          <div className="card animate-scale-in" style={{ width: '100%', maxWidth: 520, margin: 0, boxShadow: '0 20px 25px -5px rgba(0,0,0,0.3), 0 10px 10px -5px rgba(0,0,0,0.2)', background: 'var(--color-surface)' }}>
            <div className="section-header" style={{ display: 'flex', alignItems: 'center', gap: 8, borderBottom: '1px solid var(--color-border)', paddingBottom: 12 }}>
              <Package size={16} color="var(--color-primary)" />
              <span style={{ fontWeight: 700 }}>Add Custom Item to Catalog Master</span>
            </div>
            <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="field-row">
                <label className="field-label" style={{ fontWeight: 600 }}>Item Name *</label>
                <input
                  value={modalForm.name}
                  onChange={e => setModalForm({ ...modalForm, name: e.target.value })}
                  placeholder="e.g. IP Dome Camera 2MP"
                  required
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div className="field-row">
                  <label className="field-label" style={{ fontWeight: 600 }}>SKU / Item Code</label>
                  <input
                    value={modalForm.sku}
                    onChange={e => setModalForm({ ...modalForm, sku: e.target.value })}
                    placeholder="e.g. CAM-001"
                  />
                </div>
                <div className="field-row">
                  <label className="field-label" style={{ fontWeight: 600 }}>Standard Rate (₹)</label>
                  <input
                    type="number"
                    value={modalForm.default_unit_price}
                    onChange={e => setModalForm({ ...modalForm, default_unit_price: e.target.value })}
                    placeholder="1200"
                  />
                </div>
              </div>
              <div className="field-row">
                <label className="field-label" style={{ fontWeight: 600 }}>Unit of Measurement (UoM)</label>
                <select
                  value={modalForm.unit}
                  onChange={e => setModalForm({ ...modalForm, unit: e.target.value })}
                  style={{ width: '100%' }}
                >
                  {UNITS.map(u => <option key={u} value={u}>{u}</option>)}
                </select>
              </div>
              <div className="field-row">
                <label className="field-label" style={{ fontWeight: 600 }}>Scope of Work / Service Details</label>
                <textarea
                  rows={3}
                  value={modalForm.scope_of_work}
                  onChange={e => setModalForm({ ...modalForm, scope_of_work: e.target.value })}
                  placeholder="Standard scope text added to PDF automatically..."
                  style={{ resize: 'none' }}
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 12 }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowItemModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={handleSaveCustomItem}
                >
                  Save &amp; Add Row
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
