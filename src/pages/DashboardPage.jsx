import { useState, useEffect, useMemo } from 'react';
import { TrendingUp, TrendingDown, AlertTriangle } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import StatCard from '../components/ui/StatCard';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import { fmt, getInvTotal, statusMap } from '../utils/format';
import { StatsCardSkeleton, TableSkeleton } from '../components/ui/Skeleton';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';

const PIE_COLORS = ['#2563EB', '#10B981', '#7C3AED', '#F59E0B', '#EF4444', '#06B6D4'];

export default function DashboardPage({ onNavigate }) {
  const { getProducts, getCustomers, getInvoices, getExpenses, getSettings } = useApp();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 500);
    return () => clearTimeout(timer);
  }, []);

  const data = useMemo(() => {
    const products = getProducts();
    const customers = getCustomers();
    const invoices = getInvoices();
    const expenses = getExpenses();
    const paidInvs = invoices.filter((i) => i.status === 'paid');

    let totalSales = 0, totalProfit = 0;
    paidInvs.forEach((inv) => {
      const t = getInvTotal(inv);
      totalSales += t.grand;
      inv.items.forEach((it) => {
        const prod = products.find((p) => p.id === it.productId);
        totalProfit += (it.price - (prod ? prod.cost : 0)) * it.qty;
      });
    });
    const totalExp = expenses.reduce((s, e) => s + (e.amount || 0), 0);

    // Sales chart data - last 7 days
    const salesChartData = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const ds = d.toISOString().split('T')[0];
      salesChartData.push({
        day: d.toLocaleDateString('en-US', { weekday: 'short' }),
        sales: Math.round(
          invoices
            .filter((inv) => inv.date === ds && inv.status === 'paid')
            .reduce((s, inv) => s + getInvTotal(inv).grand, 0)
        ),
      });
    }

    // Category chart data
    const catMap = {};
    paidInvs.forEach((inv) =>
      inv.items.forEach((it) => {
        const p = products.find((x) => x.id === it.productId);
        const cat = p ? p.category || 'أخرى' : 'أخرى';
        catMap[cat] = (catMap[cat] || 0) + it.qty * it.price;
      })
    );
    const catChartData = Object.entries(catMap).map(([name, value]) => ({ name, value: Math.round(value) }));

    // Recent 5 invoices
    const recentInvs = [...invoices].sort((a, b) => b.id - a.id).slice(0, 5);

    // Low stock
    const s = getSettings();
    const lowStock = products.filter((p) => p.qty <= (p.minQty || s.stockAlert || 5));

    return { totalSales, totalProfit, totalExp, netProfit: totalProfit - totalExp, products, customers, invoices, salesChartData, catChartData, recentInvs, lowStock };
  }, [getProducts, getCustomers, getInvoices, getExpenses, getSettings]);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => <StatsCardSkeleton key={i} />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {[1, 2].map((i) => <div key={i} className="bg-card rounded-2xl p-6 shadow-sm"><TableSkeleton rows={4} /></div>)}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in">
      {data.lowStock.length > 0 && (
        <div className="flex items-center gap-3 px-5 py-4 bg-warning-light border border-warning/30 rounded-2xl text-sm text-yellow-800">
          <AlertTriangle size={20} className="text-warning shrink-0" />
          <span>
            <strong>تنبيه:</strong> {data.lowStock.length} منتجات وصلت لحد المخزون الأدنى —
            <button onClick={() => onNavigate('products')} className="underline mr-1 font-semibold hover:text-primary">عرض المنتجات</button>
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon="💰" label="إجمالي المبيعات" value={`${fmt(data.totalSales)} درهم`} trend={12} color="blue" />
        <StatCard icon="📈" label="صافي الربح" value={`${fmt(data.netProfit)} درهم`} trend={data.netProfit >= 0 ? 8 : -5} color={data.netProfit >= 0 ? 'green' : 'orange'} />
        <StatCard icon="📦" label="المنتجات" value={data.products.length} trend={5} color="purple" />
        <StatCard icon="👥" label="العملاء" value={data.customers.length} trend={3} color="orange" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold">📈 مبيعات آخر 7 أيام</h3>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.salesChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748B' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748B' }} />
                <Tooltip
                  contentStyle={{ borderRadius: '12px', border: '1px solid #E2E8F0', boxShadow: '0 4px 16px rgba(0,0,0,0.08)' }}
                />
                <Bar dataKey="sales" fill="#2563EB" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold">🥧 توزيع الفئات</h3>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data.catChartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {data.catChartData.map((_, index) => (
                    <Cell key={index} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ borderRadius: '12px', border: '1px solid #E2E8F0' }}
                  formatter={(value) => `${fmt(value)} درهم`}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex flex-wrap justify-center gap-3 mt-2">
              {data.catChartData.map((entry, index) => (
                <div key={entry.name} className="flex items-center gap-1.5 text-xs text-text-secondary">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: PIE_COLORS[index % PIE_COLORS.length] }} />
                  {entry.name}
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>

      <Card padding={false}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <h3 className="text-base font-bold">🧾 أحدث الفواتير</h3>
          <button
            onClick={() => onNavigate('invoices')}
            className="px-4 py-1.5 bg-primary text-white rounded-xl text-sm font-semibold hover:bg-primary-hover transition-colors"
          >
            عرض الكل
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-right">
            <thead>
              <tr className="bg-gray-50 border-b-2 border-border">
                <th className="px-4 py-3.5 text-xs font-bold text-text-secondary">رقم الفاتورة</th>
                <th className="px-4 py-3.5 text-xs font-bold text-text-secondary">العميل</th>
                <th className="px-4 py-3.5 text-xs font-bold text-text-secondary">التاريخ</th>
                <th className="px-4 py-3.5 text-xs font-bold text-text-secondary">الإجمالي</th>
                <th className="px-4 py-3.5 text-xs font-bold text-text-secondary">الحالة</th>
              </tr>
            </thead>
            <tbody>
              {data.recentInvs.length === 0 ? (
                <tr><td colSpan={5} className="text-center py-10 text-text-secondary">لا توجد فواتير بعد</td></tr>
              ) : (
                data.recentInvs.map((inv) => {
                  const cust = data.customers.find((c) => c.id === inv.customerId);
                  const t = getInvTotal(inv);
                  const s = statusMap[inv.status] || { label: inv.status, color: 'gray' };
                  return (
                    <tr key={inv.id} className="border-b border-border hover:bg-gray-50/50 transition-colors">
                      <td className="px-4 py-3 text-sm font-semibold">{inv.number}</td>
                      <td className="px-4 py-3 text-sm">{cust ? cust.name : '—'}</td>
                      <td className="px-4 py-3 text-sm text-text-secondary">{inv.date}</td>
                      <td className="px-4 py-3 text-sm font-bold">{fmt(t.grand)} درهم</td>
                      <td className="px-4 py-3"><Badge variant={s.color}>{s.label}</Badge></td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
