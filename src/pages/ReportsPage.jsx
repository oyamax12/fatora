import { useState, useMemo } from 'react';
import { FileSpreadsheet, FileText } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import { toast } from '../components/ui/Toast';
import { fmt, getInvTotal } from '../utils/format';

export default function ReportsPage() {
  const { getInvoices, getProducts, getExpenses, getSettings } = useApp();
  const [reportType, setReportType] = useState(null);

  const data = useMemo(() => {
    const invoices = getInvoices();
    const products = getProducts();
    const expenses = getExpenses();
    const s = getSettings();

    const paidInvs = invoices.filter((i) => i.status === 'paid');
    const totalSales = paidInvs.reduce((s, inv) => s + getInvTotal(inv).grand, 0);
    const totalCost = paidInvs.reduce((s, inv) => s + inv.items.reduce((ss, it) => { const p = products.find((x) => x.id === it.productId); return ss + (p ? p.cost : 0) * it.qty; }, 0), 0);
    const totalExp = expenses.reduce((s, e) => s + e.amount, 0);

    return { invoices, products, expenses, paidInvs, totalSales, totalCost, totalExp, stockAlert: s.stockAlert || 5 };
  }, [getInvoices, getProducts, getExpenses, getSettings]);

  const reports = [
    {
      key: 'sales',
      icon: '📈',
      title: 'تقرير المبيعات',
      desc: 'تفاصيل جميع المبيعات',
    },
    {
      key: 'inventory',
      icon: '📦',
      title: 'تقرير المخزون',
      desc: 'حالة المنتجات والكميات',
    },
    {
      key: 'profit',
      icon: '💰',
      title: 'تقرير الأرباح',
      desc: 'الأرباح والخسائر',
    },
  ];

  const renderReport = () => {
    switch (reportType) {
      case 'sales':
        return (
          <div className="overflow-x-auto">
            <table className="w-full text-right">
              <thead>
                <tr className="bg-gray-50 border-b-2 border-border">
                  <th className="px-4 py-3 text-xs font-bold text-text-secondary">رقم الفاتورة</th>
                  <th className="px-4 py-3 text-xs font-bold text-text-secondary">التاريخ</th>
                  <th className="px-4 py-3 text-xs font-bold text-text-secondary">الإجمالي</th>
                </tr>
              </thead>
              <tbody>
                {data.paidInvs.map((inv) => {
                  const t = getInvTotal(inv);
                  return <tr key={inv.id} className="border-b border-border"><td className="px-4 py-3 text-sm font-semibold">{inv.number}</td><td className="px-4 py-3 text-sm text-text-secondary">{inv.date}</td><td className="px-4 py-3 text-sm font-bold">{fmt(t.grand)} درهم</td></tr>;
                })}
                <tr className="bg-primary-light font-extrabold">
                  <td colSpan={2} className="px-4 py-3 text-sm">الإجمالي</td>
                  <td className="px-4 py-3 text-sm">{fmt(data.totalSales)} درهم</td>
                </tr>
              </tbody>
            </table>
          </div>
        );
      case 'inventory':
        return (
          <div className="overflow-x-auto">
            <table className="w-full text-right">
              <thead>
                <tr className="bg-gray-50 border-b-2 border-border">
                  <th className="px-4 py-3 text-xs font-bold text-text-secondary">المنتج</th>
                  <th className="px-4 py-3 text-xs font-bold text-text-secondary">الفئة</th>
                  <th className="px-4 py-3 text-xs font-bold text-text-secondary">سعر الشراء</th>
                  <th className="px-4 py-3 text-xs font-bold text-text-secondary">سعر البيع</th>
                  <th className="px-4 py-3 text-xs font-bold text-text-secondary">الكمية</th>
                  <th className="px-4 py-3 text-xs font-bold text-text-secondary">قيمة المخزون</th>
                  <th className="px-4 py-3 text-xs font-bold text-text-secondary">الحالة</th>
                </tr>
              </thead>
              <tbody>
                {data.products.map((p) => {
                  const isLow = p.qty <= (p.minQty || data.stockAlert);
                  return (
                    <tr key={p.id} className="border-b border-border">
                      <td className="px-4 py-3 text-sm font-semibold">{p.name}</td>
                      <td className="px-4 py-3 text-sm text-text-secondary">{p.category || '—'}</td>
                      <td className="px-4 py-3 text-sm">{fmt(p.cost)}</td>
                      <td className="px-4 py-3 text-sm">{fmt(p.price)}</td>
                      <td className="px-4 py-3 text-sm">{p.qty} {p.unit || ''}</td>
                      <td className="px-4 py-3 text-sm font-bold">{fmt(p.qty * p.cost)} درهم</td>
                      <td className="px-4 py-3"><span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-bold ${isLow ? 'bg-danger-light text-danger' : 'bg-success-light text-success'}`}>{isLow ? 'منخفض' : 'متوفر'}</span></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        );
      case 'profit':
        const netProfit = data.totalSales - data.totalCost - data.totalExp;
        return (
          <div className="overflow-x-auto">
            <table className="w-full text-right">
              <thead>
                <tr className="bg-gray-50 border-b-2 border-border">
                  <th className="px-4 py-3 text-xs font-bold text-text-secondary">البند</th>
                  <th className="px-4 py-3 text-xs font-bold text-text-secondary">المبلغ (درهم)</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-border"><td className="px-4 py-3 text-sm">إجمالي المبيعات</td><td className="px-4 py-3 text-sm font-bold">{fmt(data.totalSales)}</td></tr>
                <tr className="border-b border-border"><td className="px-4 py-3 text-sm">تكلفة البضاعة المباعة</td><td className="px-4 py-3 text-sm font-bold text-danger">- {fmt(data.totalCost)}</td></tr>
                <tr className="border-b border-border bg-success-light"><td className="px-4 py-3 text-sm font-bold">إجمالي الربح الخام</td><td className="px-4 py-3 text-sm font-bold text-success">{fmt(data.totalSales - data.totalCost)}</td></tr>
                <tr className="border-b border-border"><td className="px-4 py-3 text-sm">إجمالي المصاريف التشغيلية</td><td className="px-4 py-3 text-sm font-bold text-danger">- {fmt(data.totalExp)}</td></tr>
                <tr className={`font-extrabold ${netProfit >= 0 ? 'bg-success-light' : 'bg-danger-light'}`}>
                  <td className="px-4 py-3 text-sm">صافي الربح / الخسارة</td>
                  <td className={`px-4 py-3 text-sm font-extrabold ${netProfit >= 0 ? 'text-success' : 'text-danger'}`}>{fmt(netProfit)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-5 animate-in">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {reports.map((r) => (
          <div
            key={r.key}
            onClick={() => setReportType(r.key)}
            className={`bg-card rounded-2xl p-6 text-center cursor-pointer border-2 transition-all duration-200 hover:shadow-lg hover:-translate-y-0.5 ${reportType === r.key ? 'border-primary shadow-sm' : 'border-border'}`}
          >
            <div className="text-4xl mb-3">{r.icon}</div>
            <div className="text-base font-bold">{r.title}</div>
            <div className="text-xs text-text-secondary mt-1">{r.desc}</div>
          </div>
        ))}
      </div>

      {reportType && (
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold">{reports.find((r) => r.key === reportType)?.title}</h3>
            <div className="flex gap-2">
              <Button variant="secondary" size="sm" icon={<FileSpreadsheet size={15} />} onClick={() => toast('تم تصدير Excel ✓', 'success')}>Excel</Button>
              <Button size="sm" icon={<FileText size={15} />} onClick={() => toast('تم تصدير PDF ✓', 'success')}>PDF</Button>
            </div>
          </div>
          {renderReport()}
        </Card>
      )}

      {!reportType && (
        <Card>
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <span className="text-5xl mb-4">📋</span>
            <h3 className="text-lg font-semibold mb-1">اختر تقريرًا</h3>
            <p className="text-text-secondary text-sm">اختر أحد التقارير أعلاه لعرض البيانات</p>
          </div>
        </Card>
      )}
    </div>
  );
}
