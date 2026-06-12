export const fmt = (n) =>
  Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const today = () => new Date().toISOString().split('T')[0];

export const uid = (() => {
  let counter = Date.now();
  return () => ++counter;
})();

export const getInvTotal = (inv) => {
  const sub = inv.items.reduce((s, it) => s + it.qty * it.price, 0);
  return { sub, discAmt: 0, taxAmt: 0, grand: sub };
};

export const statusMap = {
  paid: { label: 'مدفوعة', color: 'success' },
  pending: { label: 'معلقة', color: 'warning' },
  cancelled: { label: 'ملغاة', color: 'danger' },
};

export const methodMap = {
  cash: 'نقدي',
  card: 'بطاقة',
  transfer: 'تحويل',
};

export const catColors = {
  إيجار: 'blue',
  رواتب: 'purple',
  مشتريات: 'warning',
  مرافق: 'success',
  تسويق: 'danger',
  أخرى: '',
};
