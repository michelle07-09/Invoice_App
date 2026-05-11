import React, { useCallback } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { theme } from '../theme';
import { formatCurrency } from '../utils/currency';
import { loadInvoices, saveInvoices } from '../utils/storage';

export default function InvoiceListScreen({ navigation, route }) {
  const { invoices, setInvoices, setCurrentInvoice } = route.params;

  useFocusEffect(useCallback(() => {
    loadInvoices().then(data => setInvoices(data));
  }, []));

  const loadInv = (inv) => {
    setCurrentInvoice(inv);
    navigation.navigate('Editor');
  };

  const deleteInv = (id) => {
    Alert.alert('Delete Invoice', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive', onPress: async () => {
          const updated = invoices.filter(i => i.id !== id);
          await saveInvoices(updated);
          setInvoices(updated);
        }
      },
    ]);
  };

  const newInv = () => {
    setCurrentInvoice(null);
    navigation.navigate('Editor');
  };

  const chipStyle = (status) => {
    if (status === 'paid') return { bg: 'rgba(62,207,142,.15)', color: theme.success };
    if (status === 'sent') return { bg: 'rgba(78,110,242,.15)', color: '#7b96ff' };
    return { bg: 'rgba(110,114,138,.15)', color: theme.text3 };
  };

  return (
    <ScrollView style={s.container} contentContainerStyle={{ paddingBottom: 80 }}>
      <View style={s.header}>
        <Text style={s.title}>Invoice History</Text>
        <TouchableOpacity style={s.newBtn} onPress={newInv}>
          <Text style={s.newBtnText}>＋ New Invoice</Text>
        </TouchableOpacity>
      </View>

      {(!invoices || invoices.length === 0) ? (
        <View style={s.empty}>
          <Text style={{ fontSize: 36, opacity: 0.2, marginBottom: 8 }}>📄</Text>
          <Text style={s.emptyTitle}>No invoices yet</Text>
          <Text style={s.emptyText}>Create your first invoice to get started.</Text>
          <TouchableOpacity style={[s.newBtn, { marginTop: 16 }]} onPress={newInv}>
            <Text style={s.newBtnText}>＋ Create Invoice</Text>
          </TouchableOpacity>
        </View>
      ) : (
        invoices.map((inv) => {
          const cs = chipStyle(inv.status);
          return (
            <TouchableOpacity key={inv.id} style={s.item} onPress={() => loadInv(inv)} onLongPress={() => deleteInv(inv.id)}>
              <View style={{ flex: 1 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                  <Text style={s.invNum}>{inv.number}</Text>
                  <View style={[s.chip, { backgroundColor: cs.bg }]}>
                    <View style={[s.chipDot, { backgroundColor: cs.color }]} />
                    <Text style={[s.chipText, { color: cs.color }]}>{inv.status || 'draft'}</Text>
                  </View>
                </View>
                <Text style={s.client}>{inv.toName || 'No client'}</Text>
                <Text style={s.date}>{inv.date}</Text>
              </View>
              <Text style={s.amount}>{formatCurrency(inv.total || 0, inv.currency || 'IDR')}</Text>
            </TouchableOpacity>
          );
        })
      )}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.ink, padding: 16 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  title: { fontSize: 18, fontWeight: '700', color: theme.text },
  newBtn: { backgroundColor: theme.gold, borderRadius: 8, paddingVertical: 8, paddingHorizontal: 16 },
  newBtnText: { color: '#fff', fontWeight: '600', fontSize: 13 },
  empty: { alignItems: 'center', paddingVertical: 60 },
  emptyTitle: { fontSize: 16, fontWeight: '600', color: theme.text2, marginBottom: 4 },
  emptyText: { fontSize: 13, color: theme.text3 },
  item: { backgroundColor: theme.surface2, borderWidth: 1, borderColor: theme.border, borderRadius: theme.radiusSm, padding: 14, marginBottom: 8, flexDirection: 'row', alignItems: 'center' },
  invNum: { fontSize: 12, color: theme.text3, fontWeight: '500' },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 12 },
  chipDot: { width: 5, height: 5, borderRadius: 3 },
  chipText: { fontSize: 10, fontWeight: '600', textTransform: 'capitalize' },
  client: { fontSize: 14, fontWeight: '500', color: theme.text, marginBottom: 2 },
  date: { fontSize: 11, color: theme.text3 },
  amount: { fontSize: 16, fontWeight: '700', color: theme.goldLight },
});
