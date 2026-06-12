import { useState, useEffect, useMemo } from 'react';
import { Plus, Edit3, Trash2, Search } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import Button from '../components/ui/Button';
import SearchInput from '../components/ui/SearchInput';
import StatCard from '../components/ui/StatCard';
import { toast } from '../components/ui/Toast';
import { fmt, uid, today, catColors, getInvTotal } from '../utils/format';
import { StatsCardSkeleton } from '../components/ui/Skeleton';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const PIE_COLORS = ['#2563EB', '#10B981', '#7C3AED', '#F59E0B', '#EF4444', '#06B6D4'];

const categories = ['إيجار', 'رواتب', 'مشتريات', 'مرافق', 'تسويق', 'أخرى'];

export default function ExpensesPage() {
  const { getExpenses, setExpenses, getInvoices } = useApp();
  const [expenses, setExpensesState] = useState([]);
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState({ desc: '', amount: '', category: 'إيجار', date: today(), notes: '' });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setExpensesState(getExpenses());
    const t = setTimeout(() => setLoading(false), 400);
    return () => clearTimeout(t);
  }, [getExpenses]);

  const invoices = getInvoices().filter((i) => i.status === 'paid');

  const filtered = useMemo(() => {
    let list = expenses;
    if (search) list = list.filter((e) => e.desc.includes(search));
    if (catFilter) list = list.filter((e) => e.category === catFilter);
    return [...list].sort((a, b) => b.id - a.id);
  }, [expenses, search, catFilter]);

  const totals = useMemo(() => {
    const total = expenses.reduce((s, e) => s + e.amount, 0);
    const totalSales = invoices.reduce((s, inv) => s + getInvTotal(inv).grand, 0);
    return { total, totalSales, net: totalSales - total, count: expenses.length };
  }, [expenses, invoices]);

  const catData = useMemo(() => {
    const map = {};
    expenses.forEach((e) => { map[e.category] = (map[e.category] || 0) + e.amount; });
    return Object.entries(map).map(([name, value]) => ({ name, value: Math.round(value) }));
  }, [expenses]);

  const profitLoss = useMemo(() => {
    const months = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(); d.setMonth(d.getMonth() - i);
      const ym = d.toISOString().slice(0, 7);
      const mSales = invoices.filter((inv) => inv.date.startsWith(ym)).reduce((s, inv) => s + getInvTotal(inv).grand, 0);
      const mExp = expenses.filter((e) => e.date.startsWith(ym)).reduce((s, e) => s + e.amount, 0);
      months.push({ label: d.toLocaleDateString('en-US', { month: 'short' }), value: Math.round(mSales - mExp) });
    }
    return months;
  }, [expenses, invoices]);

  const openModal = (id = null) => {
    if (id) {
      const e = expenses.find((x) => x.id === id);
      if (e) setForm({ desc: e.desc, amount: e.amount, category: e.category, date: e.date, notes: e.notes || '' });
      setEditId(id);
    } else {
      setForm({ desc: '', amount: '', category: 'إيجار', date: today(), notes: '' });
      setEditId(null);
    }
    setModalOpen(true);
  };

  const save = () => {
    if (!form.desc.trim() || !form.amount) { toast('أدخل الوصف والمبلغ', 'error'); return; }
    const id = editId || uid();
    const list = getExpenses();
    const obj = { id, desc: form.desc.trim(), amount: parseFloat(form.amount), category: form.category, date: form.date, notes: form.notes.trim() };
    const idx = list.findIndex((e) => e.id === id);
    if (idx >= 0) list[idx] = obj;
    else list.push(obj);
    setExpenses(list);
    setExpensesState(list);
    setModalOpen(false);
    toast(editId ? 'تم تعديل المصروف ✓' : 'تم إضافة المصروف ✓', 'success');
  };

  const remove = (id) => {
    if (!confirm('حذف هذا المصروف؟')) return;
    const list = getExpenses().filter((e) => e.id !== id);
    setExpenses(list);
    setExpensesState(list);
    toast('تم حذف المصروف', 'warn');
  };

  if (loading) {
    return <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">{[1, 2, 3, 4].map((i) => <StatsCardSkeleton key={i} />)}</div>;
  }

  return (
    <div className="space-y-6 animate-in">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon="💸" label="إجمالي المصاريف" value={`${fmt(totals.total)} درهم`} color="orange" />
        <StatCard icon="💰" label="إجمالي المبيعات" value={`${fmt(totals.totalSales)} درهم`} color="blue" />
        <StatCard icon={totals.net >= 0 ? '📈' : '📉'} label="صافي الربح" value={`${fmt(totals.net)} درهم`} color={totals.net >= 0 ? 'green' : 'orange'} />
        <StatCard icon="🧾" label="عدد المصاريف" value={totals.count} color="purple" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold">💸 المصاريف حسب الفئة</h3>
          </div>
          <div className="h-64 flex items-center justify-center">
            {catData.length === 0 ? (
              <span className="text-text-secondary">لا توجد مصاريف</span>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={catData} cx="50%" cy="50%" outerRadius={80} paddingAngle={3} dataKey="value">
                    {catData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #E2E8F0' }} formatter={(v) => `${fmt(v)} درهم`} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
          <div className="flex flex-wrap justify-center gap-3 mt-2">
            {catData.map((e, i) => (
              <div key={e.name} className="flex items-center gap-1.5 text-xs text-text-secondary">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: PIE_COLORS[i % PIE_COLORS.length] }} />
                {e.name}
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold">📊 الأرباح والخسائر</h3>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={profitLoss}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748B' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748B' }} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #E2E8F0' }} formatter={(v) => `${fmt(v)} درهم`} />
                <Bar dataKey="value" name="صافي الربح/الخسارة" radius={[6, 6, 0, 0]}>
                  {profitLoss.map((entry, i) => (
                    <Cell key={i} fill={entry.value >= 0 ? '#10B981' : '#EF4444'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
        <SearchInput value={search} onChange={setSearch} placeholder="بحث في المصاريف..." />
        <select value={catFilter} onChange={(e) => setCatFilter(e.target.value)} className="px-4 py-2.5 border border-border rounded-xl bg-card text-sm outline-none focus:border-primary">
          <option value="">كل التصنيفات</option>
          {categories.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <Button icon={<Plus size={16} />} onClick={() => openModal()}>إضافة مصروف</Button>
      </div>

      <Card padding={false}>
        <div className="overflow-x-auto">
          <table className="w-full text-right">
            <thead>
              <tr className="bg-gray-50 border-b-2 border-border">
                <th className="px-4 py-3.5 text-xs font-bold text-text-secondary">#</th>
                <th className="px-4 py-3.5 text-xs font-bold text-text-secondary">الوصف</th>
                <th className="px-4 py-3.5 text-xs font-bold text-text-secondary">الفئة</th>
                <th className="px-4 py-3.5 text-xs font-bold text-text-secondary">المبلغ</th>
                <th className="px-4 py-3.5 text-xs font-bold text-text-secondary">التاريخ</th>
                <th className="px-4 py-3.5 text-xs font-bold text-text-secondary">الإجراءات</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={6} className="text-center py-12 text-text-secondary">لا توجد مصاريف</td></tr>
              ) : (
                filtered.map((e, i) => (
                  <tr key={e.id} className="border-b border-border hover:bg-gray-50/50 transition-colors">
                    <td className="px-4 py-3 text-sm text-text-secondary">{i + 1}</td>
                    <td className="px-4 py-3">
                      <div className="text-sm font-semibold">{e.desc}</div>
                      {e.notes && <div className="text-xs text-text-secondary">{e.notes}</div>}
                    </td>
                    <td className="px-4 py-3"><Badge variant={e.category === 'إيجار' ? 'blue' : e.category === 'رواتب' ? 'purple' : e.category === 'مشتريات' ? 'warning' : e.category === 'مرافق' ? 'success' : 'gray'}>{e.category}</Badge></td>
                    <td className="px-4 py-3 text-sm font-bold">{fmt(e.amount)} درهم</td>
                    <td className="px-4 py-3 text-sm text-text-secondary">{e.date}</td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1.5">
                        <button onClick={() => openModal(e.id)} className="w-7 h-7 rounded-lg bg-primary-light text-primary flex items-center justify-center hover:opacity-80"><Edit3 size={13} /></button>
                        <button onClick={() => remove(e.id)} className="w-7 h-7 rounded-lg bg-danger-light text-danger flex items-center justify-center hover:opacity-80"><Trash2 size={13} /></button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editId ? 'تعديل مصروف' : 'إضافة مصروف'}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-sm font-semibold mb-1.5">الوصف *</label>
            <input className="w-full px-4 py-2.5 border border-border rounded-xl outline-none focus:border-primary focus:ring-2 focus:ring-primary/20" value={form.desc} onChange={(e) => setForm({ ...form, desc: e.target.value })} placeholder="وصف المصروف" />
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1.5">المبلغ *</label>
            <input type="number" className="w-full px-4 py-2.5 border border-border rounded-xl outline-none focus:border-primary focus:ring-2 focus:ring-primary/20" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} placeholder="0.00" />
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1.5">التصنيف</label>
            <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full px-4 py-2.5 border border-border rounded-xl bg-card text-sm outline-none focus:border-primary">
              {categories.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="block text-sm font-semibold mb-1.5">التاريخ</label>
            <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className="w-full px-4 py-2.5 border border-border rounded-xl bg-card text-sm outline-none focus:border-primary" />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-sm font-semibold mb-1.5">ملاحظات</label>
            <textarea className="w-full px-4 py-2.5 border border-border rounded-xl outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 resize-none min-h-[60px]" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="ملاحظات..." />
          </div>
        </div>
        <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-border">
          <Button variant="secondary" onClick={() => setModalOpen(false)}>إلغاء</Button>
          <Button onClick={save}>💾 حفظ المصروف</Button>
        </div>
      </Modal>
    </div>
  );
}
