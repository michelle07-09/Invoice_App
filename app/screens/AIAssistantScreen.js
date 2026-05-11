import React, { useState } from 'react';
import { View, Text, TextInput, ScrollView, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { theme } from '../theme';

async function callAI(prompt) {
  try {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: 'claude-sonnet-4-20250514', max_tokens: 1000, messages: [{ role: 'user', content: prompt }] }),
    });
    const data = await res.json();
    return data.content?.map(b => b.text || '').join('') || 'Tidak ada respons.';
  } catch {
    return 'Error connecting to AI. Pastikan kamu online.';
  }
}

function AICard({ title, icon, children }) {
  return (
    <View style={s.aiCard}>
      <View style={s.aiCardHeader}>
        <Text style={s.aiCardIcon}>{icon}</Text>
        <Text style={s.aiCardTitle}>{title}</Text>
        <Text style={s.aiTag}>AI-powered</Text>
      </View>
      {children}
    </View>
  );
}

export default function AIAssistantScreen({ route }) {
  const { currentInvoice, setCurrentInvoice } = route.params;
  const [taxCtx, setTaxCtx] = useState('');
  const [taxResult, setTaxResult] = useState('');
  const [taxLoading, setTaxLoading] = useState(false);

  const [priceService, setPriceService] = useState('');
  const [priceMarket, setPriceMarket] = useState('');
  const [priceCtx, setPriceCtx] = useState('');
  const [priceResult, setPriceResult] = useState('');
  const [priceLoading, setPriceLoading] = useState(false);

  const [notesBiz, setNotesBiz] = useState('');
  const [notesTenor, setNotesTenor] = useState('30 hari');
  const [notesLang, setNotesLang] = useState('Indonesia');
  const [notesBank, setNotesBank] = useState('');
  const [notesResult, setNotesResult] = useState('');
  const [notesLoading, setNotesLoading] = useState(false);

  const aiTax = async () => {
    if (!taxCtx.trim()) return;
    setTaxLoading(true); setTaxResult('');
    const country = currentInvoice?.country || '';
    const prompt = `Kamu adalah konsultan pajak internasional yang ahli.\n\nKonteks transaksi:\n${taxCtx}\n${country ? `Negara klien: ${country}` : ''}\n\nBerikan analisis pajak yang jelas dan actionable:\n1. Pajak yang berlaku\n2. Rate yang harus dikenakan\n3. Tips cross-border\n4. Risiko & catatan penting\n5. Rekomendasi\n\nGunakan bahasa Indonesia. Jawab langsung dan praktis, maksimal 250 kata.`;
    const r = await callAI(prompt);
    setTaxResult(r); setTaxLoading(false);
  };

  const aiPrice = async () => {
    if (!priceService.trim()) return;
    setPriceLoading(true); setPriceResult('');
    const cur = currentInvoice?.currency || 'IDR';
    const prompt = `Kamu adalah konsultan pricing untuk freelancer.\n\nBerikan rekomendasi harga realistis untuk:\n- Layanan: ${priceService}\n- Market: ${priceMarket || 'Indonesia'}\n- Konteks: ${priceCtx || '-'}\n- Mata uang: ${cur}\n\nBerikan: Range Harga Pasar, Struktur Pricing, Faktor harga, Rekomendasi konkret.\nJawab dalam Bahasa Indonesia, maksimal 220 kata.`;
    const r = await callAI(prompt);
    setPriceResult(r); setPriceLoading(false);
  };

  const aiNotes = async () => {
    if (!notesBiz.trim()) return;
    setNotesLoading(true); setNotesResult('');
    const prompt = `Tulis notes & payment terms profesional untuk invoice:\n- Jenis bisnis: ${notesBiz}\n- Tenor: ${notesTenor}\n- Bahasa: ${notesLang}\n${notesBank ? `- Info bank: ${notesBank}` : ''}\n\nSingkat, padat, tidak lebih dari 80 kata. Langsung tulis teksnya saja.`;
    const r = await callAI(prompt);
    setNotesResult(r); setNotesLoading(false);
  };

  const applyNotes = () => {
    if (notesResult && currentInvoice) {
      setCurrentInvoice({ ...currentInvoice, notes: notesResult });
    }
  };

  return (
    <ScrollView style={s.container} contentContainerStyle={{ paddingBottom: 80 }}>
      <View style={s.header}>
        <Text style={s.headerIcon}>⚡</Text>
        <Text style={s.headerTitle}>AI Assistant</Text>
      </View>

      {/* Tax Advisor */}
      <AICard title="Smart Tax Advisor" icon="🛡">
        <Text style={s.desc}>Deskripsikan bisnis dan transaksi kamu. AI akan memberikan saran pajak yang relevan.</Text>
        <TextInput style={[s.input, { minHeight: 70, textAlignVertical: 'top' }]} value={taxCtx} onChangeText={setTaxCtx}
          placeholder="Saya freelancer desainer di Indonesia, klien di Singapore..." placeholderTextColor={theme.text3} multiline />
        <TouchableOpacity style={s.btnAi} onPress={aiTax} disabled={taxLoading}>
          {taxLoading ? <ActivityIndicator size="small" color="#fff" /> : <Text style={s.btnAiText}>⚡ Analisis Pajak</Text>}
        </TouchableOpacity>
        {taxResult ? <View style={s.resultBox}><Text style={s.resultText}>{taxResult}</Text></View> : null}
      </AICard>

      {/* Price Suggester */}
      <AICard title="Suggest Harga" icon="💰">
        <Text style={s.desc}>Masukkan jenis layanan, AI akan merekomendasikan range harga pasar.</Text>
        <View style={{ flexDirection: 'row', gap: 8, marginBottom: 8 }}>
          <TextInput style={[s.input, { flex: 1 }]} value={priceService} onChangeText={setPriceService} placeholder="UI/UX Design, Web Dev..." placeholderTextColor={theme.text3} />
          <TextInput style={[s.input, { flex: 1 }]} value={priceMarket} onChangeText={setPriceMarket} placeholder="Indonesia, US..." placeholderTextColor={theme.text3} />
        </View>
        <TextInput style={s.input} value={priceCtx} onChangeText={setPriceCtx} placeholder="Senior level, 2 minggu..." placeholderTextColor={theme.text3} />
        <TouchableOpacity style={s.btnAi} onPress={aiPrice} disabled={priceLoading}>
          {priceLoading ? <ActivityIndicator size="small" color="#fff" /> : <Text style={s.btnAiText}>⚡ Suggest Harga</Text>}
        </TouchableOpacity>
        {priceResult ? <View style={s.resultBox}><Text style={s.resultText}>{priceResult}</Text></View> : null}
      </AICard>

      {/* Notes Generator */}
      <AICard title="Generate Notes & Terms" icon="📄">
        <Text style={s.desc}>AI akan nulis notes & payment terms profesional untuk invoice kamu.</Text>
        <View style={{ flexDirection: 'row', gap: 8, marginBottom: 8 }}>
          <TextInput style={[s.input, { flex: 1 }]} value={notesBiz} onChangeText={setNotesBiz} placeholder="Freelance design, Agency..." placeholderTextColor={theme.text3} />
          <TextInput style={[s.input, { flex: 1 }]} value={notesBank} onChangeText={setNotesBank} placeholder="BCA 1234-5678 a.n. ..." placeholderTextColor={theme.text3} />
        </View>
        <TouchableOpacity style={s.btnAi} onPress={aiNotes} disabled={notesLoading}>
          {notesLoading ? <ActivityIndicator size="small" color="#fff" /> : <Text style={s.btnAiText}>⚡ Generate Notes</Text>}
        </TouchableOpacity>
        {notesResult ? (
          <View style={s.resultBox}>
            <Text style={s.resultText}>{notesResult}</Text>
            <TouchableOpacity style={s.applyBtn} onPress={applyNotes}>
              <Text style={s.applyBtnText}>↗ Apply ke Invoice</Text>
            </TouchableOpacity>
          </View>
        ) : null}
      </AICard>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.ink, padding: 16 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 16 },
  headerIcon: { fontSize: 20 },
  headerTitle: { fontSize: 20, fontWeight: '700', color: theme.ai },
  aiCard: { backgroundColor: 'rgba(167,139,250,.05)', borderWidth: 1, borderColor: 'rgba(167,139,250,.18)', borderRadius: theme.radius, marginBottom: 16, overflow: 'hidden' },
  aiCardHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 14, borderBottomWidth: 1, borderBottomColor: 'rgba(167,139,250,.12)' },
  aiCardIcon: { fontSize: 16 },
  aiCardTitle: { fontSize: 12, fontWeight: '700', color: theme.ai, textTransform: 'uppercase', letterSpacing: 1, flex: 1 },
  aiTag: { fontSize: 11, color: theme.text3 },
  desc: { fontSize: 13, color: theme.text3, lineHeight: 20, padding: 14, paddingBottom: 8 },
  input: { backgroundColor: theme.ink2, borderWidth: 1, borderColor: theme.border2, borderRadius: theme.radiusSm, color: theme.text, fontSize: 14, paddingHorizontal: 11, paddingVertical: 9, marginHorizontal: 14, marginBottom: 8 },
  btnAi: { backgroundColor: theme.ai, borderRadius: theme.radiusSm, paddingVertical: 10, alignItems: 'center', marginHorizontal: 14, marginBottom: 14 },
  btnAiText: { color: '#fff', fontWeight: '600', fontSize: 14 },
  resultBox: { backgroundColor: theme.ink2, borderWidth: 1, borderColor: 'rgba(167,139,250,.15)', borderRadius: theme.radiusSm, padding: 14, marginHorizontal: 14, marginBottom: 14 },
  resultText: { color: theme.text2, fontSize: 13, lineHeight: 21 },
  applyBtn: { backgroundColor: theme.aiDim, borderWidth: 1, borderColor: 'rgba(167,139,250,.25)', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 6, alignSelf: 'flex-start', marginTop: 10 },
  applyBtnText: { color: theme.ai, fontSize: 12, fontWeight: '600' },
});
