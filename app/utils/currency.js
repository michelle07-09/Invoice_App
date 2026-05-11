// Currency formatting utilities
const SYM = {
  IDR: 'Rp', USD: '$', EUR: '€', GBP: '£', SGD: 'S$', AUD: 'A$',
  JPY: '¥', MYR: 'RM', THB: '฿', INR: '₹', KRW: '₩', PHP: '₱',
  VND: '₫', AED: 'AED', ZAR: 'R', BRL: 'R$', MXN: '$', CAD: 'CA$',
};

export function getSymbol(cur) {
  return SYM[cur] || cur + ' ';
}

export function formatCurrency(n, cur) {
  const s = getSymbol(cur);
  if (['IDR', 'JPY', 'KRW', 'VND'].includes(cur)) {
    return s + Math.round(n).toLocaleString('id-ID');
  }
  return s + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
