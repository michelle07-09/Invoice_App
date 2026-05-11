import React, { useState, useCallback } from 'react';
import {
  View, Text, TextInput, ScrollView, TouchableOpacity, StyleSheet,
  Alert, KeyboardAvoidingView, Platform, Modal, Image,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { theme } from '../theme';
import { TAX, COUNTRIES, CURRENCIES } from '../utils/taxData';
import { formatCurrency } from '../utils/currency';
import { saveInvoice } from '../utils/storage';
import { useFocusEffect } from '@react-navigation/native';

const Picker = ({ items, selectedValue, onValueChange, style }) => {
  const [open, setOpen] = useState(false);
  const selected = items.find(i => i.value === selectedValue);
  return (
    <View>
      <TouchableOpacity style={[s.input, style]} onPress={() => setOpen(true)}>
        <Text style={{ color: theme.text, fontSize: 14 }}>{selected?.label || 'Select...'}</Text>
      </TouchableOpacity>
      <Modal visible={open} transparent animationType="fade">
        <TouchableOpacity style={s.modalBg} activeOpacity={1} onPress={() => setOpen(false)}>
          <View style={s.pickerModal}>
            <Text style={s.pickerTitle}>Select Option</Text>
            <ScrollView style={{ maxHeight: 350 }}>
              {items.map(item => (
                <TouchableOpacity key={item.value} style={[s.pickerItem, selectedValue === item.value && s.pickerItemActive]}
                  onPress={() => { onValueChange(item.value); setOpen(false); }}>
                  <Text style={[s.pickerItemText, selectedValue === item.value && { color: theme.gold }]}>{item.label}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
};

export default function EditorScreen({ navigation, route }) {
  const { invoices, setInvoices, currentInvoice, setCurrentInvoice } = route.params;

  const makeDefault = () => ({
    id: Date.now(),
    number: `INV-${new Date().getFullYear()}-${String((invoices?.length || 0) + 1).padStart(3, '0')}`,
    date: new Date().toISOString().split('T')[0],
    due: new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0],
    fromName: '', fromEmail: '', fromAddress: '',
    toName: '', toEmail: '', toAddress: '',
    country: '', state: '', payLink: '', currency: 'IDR',
    notes: '', logo: '', status: 'draft',
    taxName: '', taxRate: 0,
    items: [{ id: 1, desc: '', qty: 1, price: '' }, { id: 2, desc: '', qty: 1, price: '' }],
    discVal: 0, discType: 'pct',
  });

  const [inv, setInv] = useState(currentInvoice || makeDefault());
  const [iid, setIid] = useState(inv.items.length + 1);

  useFocusEffect(useCallback(() => {
    if (currentInvoice && currentInvoice.id !== inv.id) {
      setInv(currentInvoice);
      setIid((currentInvoice.items?.length || 0) + 1);
    }
  }, [currentInvoice]));

  const update = (key, val) => setInv(p => ({ ...p, [key]: val }));

  const updateItem = (itemId, key, val) => {
    setInv(p => ({
      ...p,
      items: p.items.map(i => i.id === itemId ? { ...i, [key]: val } : i),
    }));
  };

  const addItem = () => {
    const newId = iid + 1;
    setIid(newId);
    setInv(p => ({ ...p, items: [...p.items, { id: newId, desc: '', qty: 1, price: '' }] }));
  };

  const removeItem = (itemId) => {
    setInv(p => ({ ...p, items: p.items.filter(i => i.id !== itemId) }));
  };

  const onCountryChange = (code) => {
    const t = TAX[code];
    if (!t) {
      update('country', code);
      setInv(p => ({ ...p, country: code, taxRate: 0, taxName: '', state: '' }));
      return;
    }
    const newCur = CURRENCIES.find(c => c.value === t.cur) ? t.cur : inv.currency;
    if (t.hasStates) {
      setInv(p => ({ ...p, country: code, currency: newCur, taxRate: 0, taxName: '', state: '' }));
    } else {
      setInv(p => ({ ...p, country: code, currency: newCur, taxRate: t.rate, taxName: `${t.name} (${code})`, state: '' }));
    }
  };

  const onStateChange = (stateCode) => {
    const t = TAX[inv.country];
    if (!t?.states?.[stateCode]) return;
    const st = t.states[stateCode];
    setInv(p => ({ ...p, state: stateCode, taxRate: st.r, taxName: `Sales Tax ${st.n}` }));
  };

  const pickLogo = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.7,
      base64: true,
    });
    if (!result.canceled) {
      const uri = result.assets[0].uri;
      update('logo', uri);
    }
  };

  // Calculations
  const sub = inv.items.reduce((a, i) => a + ((parseFloat(i.qty) || 0) * (parseFloat(i.price) || 0)), 0);
  const tax = sub * ((inv.taxRate || 0) / 100);
  const dv = parseFloat(inv.discVal) || 0;
  const disc = inv.discType === 'pct' ? sub * (dv / 100) : dv;
  const total = Math.max(0, sub + tax - disc);

  const doSave = async () => {
    const data = { ...inv, sub, tax, disc, total };
    const updated = await saveInvoice(data, [...(invoices || [])]);
    setInvoices(updated);
    setCurrentInvoice(data);
    Alert.alert('✓ Saved', 'Invoice saved successfully!');
  };

  const doPreview = async () => {
    const data = { ...inv, sub, tax, disc, total };
    const updated = await saveInvoice(data, [...(invoices || [])]);
    setInvoices(updated);
    setCurrentInvoice(data);
    navigation.navigate('Preview');
  };

  const stateItems = inv.country === 'US' && TAX.US?.states
    ? [{ value: '', label: '— Select state —' }, ...Object.entries(TAX.US.states).map(([k, v]) => ({ value: k, label: `${v.n} (${v.r}%)` }))]
    : [];

  const countryItems = COUNTRIES.map(c => ({ value: c.code, label: c.label }));
  const currencyItems = CURRENCIES.map(c => ({ value: c.value, label: c.label }));

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={s.container} contentContainerStyle={{ paddingBottom: 100 }}>

        {/* Invoice Details */}
        <View style={s.panel}>
          <View style={s.panelHeader}>
            <Text style={s.panelTitle}>INVOICE DETAILS</Text>
            <View style={[s.chip, inv.status === 'paid' ? s.chipPaid : s.chipDraft]}>
              <View style={[s.chipDot, inv.status === 'paid' && { backgroundColor: theme.success }]} />
              <Text style={[s.chipText, inv.status === 'paid' && { color: theme.success }]}>
                {inv.status === 'paid' ? 'Paid' : 'Draft'}
              </Text>
            </View>
          </View>
          <View style={s.panelBody}>
            <View style={s.row}>
              <View style={s.flex1}><Text style={s.label}>Invoice #</Text><TextInput style={s.input} value={inv.number} onChangeText={v => update('number', v)} placeholderTextColor={theme.text3} /></View>
            </View>
            <View style={s.row}>
              <View style={s.flex1}><Text style={s.label}>Issue Date</Text><TextInput style={s.input} value={inv.date} onChangeText={v => update('date', v)} placeholder="YYYY-MM-DD" placeholderTextColor={theme.text3} /></View>
              <View style={s.flex1}><Text style={s.label}>Due Date</Text><TextInput style={s.input} value={inv.due} onChangeText={v => update('due', v)} placeholder="YYYY-MM-DD" placeholderTextColor={theme.text3} /></View>
            </View>
            <View style={s.row}>
              <View style={s.flex1}><Text style={s.label}>Currency</Text><Picker items={currencyItems} selectedValue={inv.currency} onValueChange={v => update('currency', v)} /></View>
              <View style={s.flex1}><Text style={s.label}>Payment Link</Text><TextInput style={s.input} value={inv.payLink} onChangeText={v => update('payLink', v)} placeholder="https://..." placeholderTextColor={theme.text3} /></View>
            </View>
          </View>
        </View>

        {/* Your Business */}
        <View style={s.panel}>
          <View style={s.panelHeader}><Text style={s.panelTitle}>YOUR BUSINESS</Text></View>
          <View style={s.panelBody}>
            <View style={s.row}>
              <View style={s.flex1}><Text style={s.label}>Business Name</Text><TextInput style={s.input} value={inv.fromName} onChangeText={v => update('fromName', v)} placeholder="Acme Studio" placeholderTextColor={theme.text3} /></View>
              <View style={s.flex1}><Text style={s.label}>Email</Text><TextInput style={s.input} value={inv.fromEmail} onChangeText={v => update('fromEmail', v)} placeholder="hello@acme.co" placeholderTextColor={theme.text3} keyboardType="email-address" /></View>
            </View>
            <View style={s.row}>
              <View style={s.flex1}><Text style={s.label}>Address</Text><TextInput style={s.input} value={inv.fromAddress} onChangeText={v => update('fromAddress', v)} placeholder="Jakarta, Indonesia" placeholderTextColor={theme.text3} /></View>
            </View>
            <TouchableOpacity style={s.logoZone} onPress={pickLogo}>
              {inv.logo ? <Image source={{ uri: inv.logo }} style={s.logoPreview} /> : <Text style={s.logoPlaceholder}>📷 Tap to upload logo</Text>}
            </TouchableOpacity>
          </View>
        </View>

        {/* Bill To */}
        <View style={s.panel}>
          <View style={s.panelHeader}><Text style={s.panelTitle}>BILL TO (CLIENT)</Text></View>
          <View style={s.panelBody}>
            <View style={s.row}>
              <View style={s.flex1}><Text style={s.label}>Client Name</Text><TextInput style={s.input} value={inv.toName} onChangeText={v => update('toName', v)} placeholder="PT. Maju Bersama" placeholderTextColor={theme.text3} /></View>
              <View style={s.flex1}><Text style={s.label}>Client Email</Text><TextInput style={s.input} value={inv.toEmail} onChangeText={v => update('toEmail', v)} placeholder="billing@client.com" placeholderTextColor={theme.text3} keyboardType="email-address" /></View>
            </View>
            <View style={s.row}>
              <View style={s.flex1}><Text style={s.label}>Country</Text><Picker items={countryItems} selectedValue={inv.country} onValueChange={onCountryChange} /></View>
              {inv.country === 'US' && stateItems.length > 0 && (
                <View style={s.flex1}><Text style={s.label}>State</Text><Picker items={stateItems} selectedValue={inv.state} onValueChange={onStateChange} /></View>
              )}
            </View>
            {inv.taxRate > 0 && (
              <View style={s.taxBadge}>
                <Text style={s.taxBadgeText}>🛡 {inv.taxName} {inv.taxRate}% — auto-applied</Text>
              </View>
            )}
            <View style={s.row}>
              <View style={s.flex1}><Text style={s.label}>Address</Text><TextInput style={s.input} value={inv.toAddress} onChangeText={v => update('toAddress', v)} placeholder="Client address" placeholderTextColor={theme.text3} /></View>
            </View>
          </View>
        </View>

        {/* Line Items */}
        <View style={s.panel}>
          <View style={s.panelHeader}><Text style={s.panelTitle}>LINE ITEMS</Text></View>
          <View style={s.panelBody}>
            {inv.items.map((item) => {
              const itemSub = (parseFloat(item.qty) || 0) * (parseFloat(item.price) || 0);
              return (
                <View key={item.id} style={s.itemRow}>
                  <TextInput style={[s.input, { flex: 2, marginRight: 6 }]} value={item.desc} onChangeText={v => updateItem(item.id, 'desc', v)} placeholder="Description" placeholderTextColor={theme.text3} />
                  <TextInput style={[s.input, { flex: 0.5, marginRight: 6, textAlign: 'center' }]} value={String(item.qty)} onChangeText={v => updateItem(item.id, 'qty', v)} keyboardType="numeric" placeholderTextColor={theme.text3} />
                  <TextInput style={[s.input, { flex: 1, marginRight: 6, textAlign: 'right' }]} value={String(item.price)} onChangeText={v => updateItem(item.id, 'price', v)} placeholder="0" keyboardType="numeric" placeholderTextColor={theme.text3} />
                  <Text style={s.itemSub}>{itemSub > 0 ? formatCurrency(itemSub, inv.currency) : '—'}</Text>
                  <TouchableOpacity style={s.btnRm} onPress={() => removeItem(item.id)}>
                    <Text style={{ color: theme.text3, fontSize: 18 }}>×</Text>
                  </TouchableOpacity>
                </View>
              );
            })}
            <TouchableOpacity style={s.btnAdd} onPress={addItem}>
              <Text style={{ color: theme.text3, fontSize: 14 }}>＋ Add item</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Notes */}
        <View style={s.panel}>
          <View style={s.panelHeader}><Text style={s.panelTitle}>NOTES & PAYMENT TERMS</Text></View>
          <View style={s.panelBody}>
            <TextInput style={[s.input, { minHeight: 80, textAlignVertical: 'top' }]} value={inv.notes} onChangeText={v => update('notes', v)}
              placeholder="Payment terms, bank details..." placeholderTextColor={theme.text3} multiline />
          </View>
        </View>

        {/* Summary */}
        <View style={s.panel}>
          <View style={s.panelHeader}><Text style={s.panelTitle}>SUMMARY</Text></View>
          <View style={s.panelBody}>
            <View style={s.sumRow}><Text style={s.sumLabel}>Subtotal</Text><Text style={s.sumVal}>{formatCurrency(sub, inv.currency)}</Text></View>
            <View style={s.sumRow}><Text style={s.sumLabel}>{inv.taxName || 'Tax'} ({inv.taxRate || 0}%)</Text><Text style={s.sumVal}>{formatCurrency(tax, inv.currency)}</Text></View>
            {disc > 0 && <View style={s.sumRow}><Text style={s.sumLabel}>Discount</Text><Text style={[s.sumVal, { color: theme.success }]}>−{formatCurrency(disc, inv.currency)}</Text></View>}
            <View style={[s.sumRow, s.grandRow]}>
              <Text style={s.grandLabel}>Total Due</Text>
              <Text style={s.grandVal}>{formatCurrency(total, inv.currency)}</Text>
            </View>
            <View style={s.divider} />
            <Text style={s.label}>Discount</Text>
            <View style={[s.row, { marginTop: 4 }]}>
              <TextInput style={[s.input, { flex: 1 }]} value={String(inv.discVal || 0)} onChangeText={v => update('discVal', v)} keyboardType="numeric" placeholderTextColor={theme.text3} />
              <Picker items={[{ value: 'pct', label: '%' }, { value: 'flat', label: 'Flat' }]} selectedValue={inv.discType} onValueChange={v => update('discType', v)} style={{ width: 70, marginLeft: 8 }} />
            </View>
          </View>
          <View style={s.actionRow}>
            <TouchableOpacity style={s.btnGold} onPress={doPreview}>
              <Text style={s.btnGoldText}>👁 Preview</Text>
            </TouchableOpacity>
            <TouchableOpacity style={s.btnGhost} onPress={doSave}>
              <Text style={s.btnGhostText}>💾 Save</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.ink, padding: 16 },
  panel: { backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.border, borderRadius: theme.radius, marginBottom: 14, overflow: 'hidden' },
  panelHeader: { padding: 14, borderBottomWidth: 1, borderBottomColor: theme.border, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  panelTitle: { fontSize: 11, fontWeight: '700', letterSpacing: 1.2, color: theme.text3, textTransform: 'uppercase' },
  panelBody: { padding: 14 },
  row: { flexDirection: 'row', gap: 10, marginBottom: 10 },
  flex1: { flex: 1 },
  label: { fontSize: 10, fontWeight: '700', color: theme.text3, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 4 },
  input: { backgroundColor: theme.ink2, borderWidth: 1, borderColor: theme.border2, borderRadius: theme.radiusSm, color: theme.text, fontSize: 14, paddingHorizontal: 11, paddingVertical: 9 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 9, paddingVertical: 2, borderRadius: 20 },
  chipDraft: { backgroundColor: 'rgba(110,114,138,.15)' },
  chipPaid: { backgroundColor: 'rgba(62,207,142,.15)' },
  chipDot: { width: 5, height: 5, borderRadius: 3, backgroundColor: theme.text3 },
  chipText: { fontSize: 11, fontWeight: '600', color: theme.text3 },
  logoZone: { borderWidth: 1.5, borderStyle: 'dashed', borderColor: theme.border2, borderRadius: theme.radiusSm, padding: 16, alignItems: 'center', marginTop: 8 },
  logoPlaceholder: { color: theme.text3, fontSize: 13 },
  logoPreview: { height: 50, width: 140, resizeMode: 'contain' },
  taxBadge: { backgroundColor: theme.goldDim, borderWidth: 1, borderColor: 'rgba(201,168,76,.22)', borderRadius: 20, paddingHorizontal: 12, paddingVertical: 5, alignSelf: 'flex-start', marginVertical: 8 },
  taxBadgeText: { color: theme.goldLight, fontSize: 12, fontWeight: '600' },
  itemRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  itemSub: { fontSize: 12, fontWeight: '600', color: theme.text2, width: 70, textAlign: 'right', marginRight: 4 },
  btnRm: { width: 28, height: 28, borderWidth: 1, borderColor: theme.border2, borderRadius: 6, alignItems: 'center', justifyContent: 'center' },
  btnAdd: { borderWidth: 1, borderStyle: 'dashed', borderColor: theme.border2, borderRadius: theme.radiusSm, padding: 10, alignItems: 'center', marginTop: 6 },
  sumRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: theme.border },
  sumLabel: { color: theme.text3, fontSize: 14 },
  sumVal: { color: theme.text2, fontSize: 14, fontWeight: '500' },
  grandRow: { borderBottomWidth: 0, paddingTop: 12, marginTop: 4 },
  grandLabel: { color: theme.text, fontSize: 16, fontWeight: '700' },
  grandVal: { color: theme.goldLight, fontSize: 22, fontWeight: '700' },
  divider: { height: 1, backgroundColor: theme.border, marginVertical: 14 },
  actionRow: { flexDirection: 'row', gap: 8, padding: 14, borderTopWidth: 1, borderTopColor: theme.border },
  btnGold: { flex: 1, backgroundColor: theme.gold, borderRadius: theme.radiusSm, paddingVertical: 12, alignItems: 'center' },
  btnGoldText: { color: '#fff', fontWeight: '600', fontSize: 15 },
  btnGhost: { flex: 0.6, borderWidth: 1, borderColor: theme.border2, borderRadius: theme.radiusSm, paddingVertical: 12, alignItems: 'center' },
  btnGhostText: { color: theme.text2, fontWeight: '500', fontSize: 14 },
  modalBg: { flex: 1, backgroundColor: 'rgba(0,0,0,.65)', justifyContent: 'center', alignItems: 'center' },
  pickerModal: { backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.border2, borderRadius: theme.radius, padding: 20, width: '85%', maxWidth: 400 },
  pickerTitle: { fontSize: 16, fontWeight: '700', color: theme.text, marginBottom: 12 },
  pickerItem: { paddingVertical: 10, paddingHorizontal: 8, borderBottomWidth: 1, borderBottomColor: theme.border },
  pickerItemActive: { backgroundColor: theme.goldDim },
  pickerItemText: { color: theme.text2, fontSize: 14 },
});
