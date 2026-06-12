import { useState, useEffect, useMemo } from 'react';
import { useApp } from '../contexts/AppContext';
import Card from '../components/ui/Card';
import StatCard from '../components/ui/StatCard';
import { fmt, getInvTotal } from '../utils/format';
import { StatsCardSkeleton } from '../components/ui/Skeleton';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';

export default function SalesPage() {
  const { getInvoices, getProducts, getExpenses } = useApp();
  const [period, setPeriod] = useState('monthly');
  const [loading, setLoading] = useState(true);

  useEffect(() => { const t = setTimeout(() => setLoading(false), 400); return () => clearTimeout(t); }, []);

  const data = useMemo(() => {
    const invoices = getInvoices().filter((i) => i.status === 'paid');
    const products = getProducts();
    const expenses = getExpenses();

    let totalSales = 0, totalProfit = 0;
    invoices.forEach((inv) => {
      totalSales += getInvTotal(inv).grand;
      inv.items.forEach((it) => {
        const prod = products.find((p) => p.id === it.productId);
        totalProfit += (it.price - (prod ? prod.cost : 0)) * it.qty;
      });
    });
    const totalExp = expenses.reduce((s, e) => s + e.amount, 0);
    const netProfit = totalProfit - totalExp;

    // Chart data
    let labels = [];
    const now = new Date();
    if (period === 'daily') {
      for (let i = 6; i >= 0; i--) {
        const d = new Date(); d.setDate(d.getDate() - i);
        const ds = d.toISOString().split('T')[0];
        labels.push({ key: ds, label: d.toLocaleDateString('en-US', { weekday: 'short' }) });
      }
    } else if (period === 'monthly') {
      for (let i = 5; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        labels.push({ key: d.toISOString().slice(0, 7), label: d.toLocaleDateString('en-US', { month: 'short', year: '2-digit' }) });
      }
    } else {
      for (let i = 3; i >= 0; i--) {
        const yr = now.getFullYear() - i;
        labels.push({ key: String(yr), label: String(yr) });
      }
    }

    const salesData = labels.map((l) => {
      const filtered = invoices.filter((inv) => inv.date.startsWith(l.key));
      const sales = filtered.reduce((s, inv) => s + getInvTotal(inv).grand, 0);
      let profit = 0;
      filtered.forEach((inv) => inv.items.forEach((it) => {
        const prod = products.find((p) => p.id === it.productId);
        profit += (it.price - (prod ? prod.cost : 0)) * it.qty;
      }));
      return { label: l.label, sales: Math.round(sales), profit: Math.round(profit), expense: Math.round(totalExp / labels.length) };
    });

    const prodSales = {};
    invoices.forEach((inv) => inv.items.forEach((it) => {
      if (!prodSales[it.productId]) prodSales[it.productId] = { name: it.name, qty: 0, total: 0 };
      prodSales[it.productId].qty += it.qty;
      prodSales[it.productId].total += it.qty * it.price;
    }));
    const topProducts = Object.values(prodSales).sort((a, b) => b.total - a.total).slice(0, 10);

    return { totalSales, totalProfit, totalExp, netProfit, salesData, topProducts };
  }, [getInvoices, getProducts, getExpenses, period]);

  if (loading) {
    return <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">{[1, 2, 3, 4].map((i) => <StatsCardSkeleton key={i} />)}</div>;
  }

  return (
    <div className="space-y-6 animate-in">
      <div className="flex gap-3">
        <select value={period} onChange={(e) => setPeriod(e.target.value)} className="px-4 py-2.5 border border-border rounded-xl bg-card text-sm outline-none focus:border-primary">
          <option value="daily">يومي</option>
          <option value="monthly">شهري</option>
          <option value="yearly">سنوي</option>
        </select>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon="💰" label="إجمالي المبيعات" value={`${fmt(data.totalSales)} درهم`} color="blue" />
        <StatCard icon="📈" label="إجمالي الأرباح الخام" value={`${fmt(data.totalProfit)} درهم`} color="green" />
        <StatCard icon="💸" label="إجمالي المصاريف" value={`${fmt(data.totalExp)} درهم`} color="orange" />
        <StatCard icon="🏆" label="صافي الربح" value={`${fmt(data.netProfit)} درهم`} color={data.netProfit >= 0 ? 'purple' : 'orange'} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold">📊 إجمالي المبيعات</h3>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.salesData} barGap={4}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748B' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748B' }} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #E2E8F0', boxShadow: '0 4px 16px rgba(0,0,0,0.08)' }} />
                <Bar dataKey="sales" name="المبيعات" fill="#2563EB" radius={[6, 6, 0, 0]} />
                <Bar dataKey="profit" name="الأرباح" fill="#10B981" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold">📉 الأرباح والمصاريف</h3>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.salesData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748B' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748B' }} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #E2E8F0' }} />
                <Line type="monotone" dataKey="profit" name="الأرباح" stroke="#10B981" strokeWidth={2.5} dot={{ r: 4, fill: '#10B981' }} />
                <Line type="monotone" dataKey="expense" name="المصاريف" stroke="#EF4444" strokeWidth={2.5} strokeDasharray="5 5" dot={{ r: 4, fill: '#EF4444' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <Card>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-bold">📋 أعلى المنتجات مبيعًا</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-right">
            <thead>
              <tr className="bg-gray-50 border-b-2 border-border">
                <th className="px-4 py-3 text-xs font-bold text-text-secondary">#</th>
                <th className="px-4 py-3 text-xs font-bold text-text-secondary">المنتج</th>
                <th className="px-4 py-3 text-xs font-bold text-text-secondary">الكمية المباعة</th>
                <th className="px-4 py-3 text-xs font-bold text-text-secondary">إجمالي المبيعات</th>
              </tr>
            </thead>
            <tbody>
              {data.topProducts.map((p, i) => (
                <tr key={i} className="border-b border-border">
                  <td className="px-4 py-3 text-sm text-text-secondary">{i + 1}</td>
                  <td className="px-4 py-3 text-sm font-semibold">{p.name}</td>
                  <td className="px-4 py-3 text-sm">{p.qty}</td>
                  <td className="px-4 py-3 text-sm font-bold">{fmt(p.total)} درهم</td>
                </tr>
              ))}
              {data.topProducts.length === 0 && (
                <tr><td colSpan={4} className="text-center py-8 text-text-secondary">لا توجد بيانات</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
