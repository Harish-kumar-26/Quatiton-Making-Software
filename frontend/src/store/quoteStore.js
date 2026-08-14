/**
 * Zustand store for managing draft quotation state.
 */
import { create } from 'zustand';

const emptyItem = () => ({
  s_no: 1,
  particulars: '',
  description: '',
  scope_of_work: '',
  unit: 'Nos',
  qty: '',
  unit_price: '',
  total_price: '0.00',
});

const useQuoteStore = create((set, get) => ({
  ref_no: '',
  date: new Date().toISOString().split('T')[0],
  valid_until: '',
  client_id: null,
  client_name: '',
  client_address: '',
  client_contact_person: '',
  client_city: '',
  client_state_name: '',
  client_state_code: '',
  client_gst_no: '',
  subject: '',

  salutation: 'Dear Sir/Madam',
  introduction: 'We are a professionally managed security and surveillance solutions provider delivering reliable CCTV solutions with structured installation practices and high-performance components to ensure efficient monitoring and recording.',
  custom_scope_of_work: '',

  items: [emptyItem()],

  gst_rate: '18',
  subtotal: '0.00',
  gst_amount: '0.00',
  gross_total: '0.00',

  terms_conditions: '1. Warranty 1 year On Material strictly as per manufacturer policy.\n2. Delivery subject to availability of stock.\n3. Payment Terms: 100% Advance\n4. Prices are valid for 15 days from the quotation date.\n5. Any additional requirement will be charged separately.\n6. Electrical power will be provided by the client.',

  setField: (field, value) => set({ [field]: value }),

  setClient: (client) => set({
    client_id: client.id,
    client_name: client.company || client.name,
    client_address: client.address,
    client_contact_person: client.contact_person || '',
    client_city: client.city || '',
    client_state_name: client.state_name || '',
    client_state_code: client.state_code || '',
    client_gst_no: client.gst_no || '',
  }),

  addItem: () => set((state) => ({
    items: [...state.items, { ...emptyItem(), s_no: state.items.length + 1 }],
  })),

  removeItem: (index) => set((state) => {
    const items = state.items.filter((_, i) => i !== index)
      .map((item, i) => ({ ...item, s_no: i + 1 }));
    const newItems = items.length ? items : [emptyItem()];
    
    // Recalculate totals
    const subtotal = newItems.reduce((sum, item) => sum + parseFloat(item.total_price || 0), 0);
    const gstRate = parseFloat(state.gst_rate) || 0;
    const gstAmount = subtotal * (gstRate / 100);
    const grossTotal = subtotal + gstAmount;

    return { 
      items: newItems,
      subtotal: subtotal.toFixed(2),
      gst_amount: gstAmount.toFixed(2),
      gross_total: grossTotal.toFixed(2),
    };
  }),

  updateItem: (index, field, value) => set((state) => {
    const items = [...state.items];
    items[index] = { ...items[index], [field]: value };

    if (field === 'qty' || field === 'unit_price') {
        const qty = parseFloat(items[index].qty) || 0;
        const unitPrice = parseFloat(items[index].unit_price) || 0;
        items[index].total_price = (qty * unitPrice).toFixed(2);
    }

    // Auto-add new row if the user starts typing in the last row's item/description
    if (index === items.length - 1 && field === 'particulars' && value.trim() !== '') {
        items.push({ ...emptyItem(), s_no: items.length + 1 });
    }

    const subtotal = items.reduce((sum, item) => sum + parseFloat(item.total_price || 0), 0);
    const gstRate = parseFloat(state.gst_rate) || 0;
    const gstAmount = subtotal * (gstRate / 100);
    const grossTotal = subtotal + gstAmount;

    return {
      items,
      subtotal: subtotal.toFixed(2),
      gst_amount: gstAmount.toFixed(2),
      gross_total: grossTotal.toFixed(2),
    };
  }),

  setGstRate: (rate) => set((state) => {
    const subtotal = parseFloat(state.subtotal) || 0;
    const gstRate = parseFloat(rate) || 0;
    const gstAmount = subtotal * (gstRate / 100);
    const grossTotal = subtotal + gstAmount;
    return {
      gst_rate: rate,
      gst_amount: gstAmount.toFixed(2),
      gross_total: grossTotal.toFixed(2),
    };
  }),

  loadFromProduct: (index, product) => set((state) => {
    const items = [...state.items];
    items[index] = {
      ...items[index],
      particulars: product.name,
      description: product.default_description || '',
      scope_of_work: product.scope_of_work || '',
      unit: product.unit || 'Nos',
      unit_price: product.default_unit_price,
    };
    
    // Recalculate row total
    const qty = parseFloat(items[index].qty) || 0;
    const unitPrice = parseFloat(items[index].unit_price) || 0;
    items[index].total_price = (qty * unitPrice).toFixed(2);
    
    // Auto-add new row if a product was selected in the last row
    if (index === items.length - 1) {
        items.push({ ...emptyItem(), s_no: items.length + 1 });
    }

    const subtotal = items.reduce((sum, item) => sum + parseFloat(item.total_price || 0), 0);
    const gstRate = parseFloat(state.gst_rate) || 0;
    const gstAmount = subtotal * (gstRate / 100);
    const grossTotal = subtotal + gstAmount;

    return {
      items,
      subtotal: subtotal.toFixed(2),
      gst_amount: gstAmount.toFixed(2),
      gross_total: grossTotal.toFixed(2),
    };
  }),

  reset: () => set({
    ref_no: '',
    date: new Date().toISOString().split('T')[0],
    valid_until: '',
    client_id: null,
    client_name: '',
    client_address: '',
    client_contact_person: '',
    client_city: '',
    client_state_name: '',
    client_state_code: '',
    client_gst_no: '',
    subject: '',
    salutation: 'Dear Sir/Madam',
    introduction: 'We are a professionally managed security and surveillance solutions provider...',
    custom_scope_of_work: '',
    items: [emptyItem()],
    gst_rate: '18',
    subtotal: '0.00',
    gst_amount: '0.00',
    gross_total: '0.00',
    terms_conditions: '',
  }),

  loadQuote: (quote) => set({
    ref_no: quote.ref_no,
    date: quote.quote_date,
    valid_until: quote.valid_until || '',
    client_id: quote.client_id,
    client_name: quote.client_name,
    client_address: quote.client_address,
    client_contact_person: quote.client_contact_person || '',
    client_city: quote.client_city || '',
    client_state_name: quote.client_state_name || '',
    client_state_code: quote.client_state_code || '',
    client_gst_no: quote.client_gst_no || '',
    subject: quote.subject,
    salutation: quote.salutation,
    introduction: quote.introduction,
    custom_scope_of_work: quote.custom_scope_of_work,
    items: quote.items?.length ? [...quote.items, { ...emptyItem(), s_no: quote.items.length + 1 }] : [emptyItem()],
    gst_rate: String(quote.gst_rate),
    subtotal: String(quote.subtotal),
    gst_amount: String(quote.gst_amount),
    gross_total: String(quote.gross_total),
    terms_conditions: quote.terms_conditions,
  }),
}));

export default useQuoteStore;
