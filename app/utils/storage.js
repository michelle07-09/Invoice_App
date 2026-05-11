import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = 'if2_invoices';

export async function loadInvoices() {
  try {
    const data = await AsyncStorage.getItem(KEY);
    return data ? JSON.parse(data) : [];
  } catch { return []; }
}

export async function saveInvoices(invoices) {
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify(invoices));
  } catch (e) { console.warn('Save failed:', e); }
}

export async function saveInvoice(invoice, invoices) {
  const idx = invoices.findIndex(x => x.id === invoice.id);
  if (idx >= 0) invoices[idx] = invoice;
  else invoices.unshift(invoice);
  await saveInvoices(invoices);
  return [...invoices];
}
