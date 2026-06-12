import { useState, useEffect, useMemo } from 'react';
import { Plus, Edit3, Trash2, Eye, Search } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import Button from '../components/ui/Button';
import SearchInput from '../components/ui/SearchInput';
import EmptyState from '../components/ui/EmptyState';
import { toast } from '../components/ui/Toast';
import { fmt, uid, getInvTotal } from '../utils/format';

export default function CustomersPage() {
  const { getCustomers, setCustomers, getInvoices } = useApp();
  const [customers, setCustomersState] = useState([]);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [historyData, setHistoryData] = useState(null);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState({ name: '', phone: '', email: '', address: '', notes: '' });

  useEffect(() => {
    setCustomersState(getCustomers());
  }, [getCustomers]);

  const invoices = getInvoices();

  const filtered = useMemo(() => {
    if (!search) return customers;
    return customers.filter((c) => c.name.includes(search) || (c.phone || '').includes(search));
  }, [customers, search]);

  const openModal = (id = null) => {
    if (id) {
      const c = customers.find((x) => x.id === id);
      if (c) setForm({ name: c.name, phone: c.phone || '', email: c.email || '', address: c.address || '', notes: c.notes || '' });
      setEditId(id);
    } else {
      setForm({ name: '', phone: '', email: '', address: '', notes: '' });
      setEditId(null);
    }
    setModalOpen(true);
  };

  const save = () => {
    if (!form.name.trim()) { toast('أدخل اسم العميل', 'error'); return; }
    const id = editId || uid();
    const list = getCustomers();
    const obj = { id, name: form.name.trim(), phone: form.phone.trim(), email: form.email.trim(), address: form.address.trim(), notes: form.notes.trim() };
    const idx = list.findIndex((c) => c.id === id);
    if (idx >= 0) list[idx] = obj;
    else list.push(obj);
    setCustomers(list);
    setCustomersState(list);
    setModalOpen(false);
    toast(editId ? 'تم تعديل العميل ✓' : 'تم إضافة العميل ✓', 'success');
  };

  const remove = (id) => {
    if (!confirm('هل تريد حذف هذا العميل؟')) return;
    const list = getCustomers().filter((c) => c.id !== id);
    setCustomers(list);
    setCustomersState(list);
    toast('تم حذف العميل', 'warn');
  };

  const viewHistory = (customer) => {
    const custInvs = invoices.filter((inv) => inv.customerId === customer.id);
    const total = custInvs.reduce((s, inv) => s + getInvTotal(inv).grand, 0);
    setHistoryData({ customer, invoices: custInvs, total });
    setHistoryOpen(true);
  };

  return (
    <div className="space-y-5 animate-in">
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
        <SearchInput value={search} onChange={setSearch} placeholder="بحث عن عميل..." />
        <Button icon={<Plus size={16} />} onClick={() => openModal()}>إضافة عميل</Button>
      </div>

      <Card padding={false}>
        <div className="overflow-x-auto">
          <table className="w-full text-right">
            <thead>
              <tr className="bg-gray-50 border-b-2 border-border">
                <th className="px-4 py-3.5 text-xs font-bold text-text-secondary">#</th>
                <th className="px-4 py-3.5 text-xs font-bold text-text-secondary">الاسم</th>
                <th className="px-4 py-3.5 text-xs font-bold text-text-secondary">الهاتف</th>
                <th className="px-4 py-3.5 text-xs font-bold text-text-secondary">العنوان</th>
                <th className="px-4 py-3.5 text-xs font-bold text-text-secondary">الفواتير</th>
                <th className="px-4 py-3.5 text-xs font-bold text-text-secondary">الإجراءات</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={6} className="text-center py-12 text-text-secondary">لا يوجد عملاء بعد</td></tr>
              ) : (
                filtered.map((c, i) => {
                  const invCount = invoices.filter((inv) => inv.customerId === c.id).length;
                  return (
                    <tr key={c.id} className="border-b border-border hover:bg-gray-50/50 transition-colors">
                      <td className="px-4 py-3 text-sm text-text-secondary">{i + 1}</td>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-sm">{c.name}</div>
                        {c.email && <div className="text-xs text-text-secondary">{c.email}</div>}
                      </td>
                      <td className="px-4 py-3 text-sm">{c.phone || '—'}</td>
                      <td className="px-4 py-3 text-sm text-text-secondary">{c.address || '—'}</td>
                      <td className="px-4 py-3"><Badge variant="blue">{invCount} فاتورة</Badge></td>
                      <td className="px-4 py-3">
                        <div className="flex gap-1.5">
                          <button onClick={() => viewHistory(c)} className="w-7 h-7 rounded-lg bg-success-light text-success flex items-center justify-center hover:opacity-80" title="السجل"><Eye size={13} /></button>
                          <button onClick={() => openModal(c.id)} className="w-7 h-7 rounded-lg bg-primary-light text-primary flex items-center justify-center hover:opacity-80" title="تعديل"><Edit3 size={13} /></button>
                          <button onClick={() => remove(c.id)} className="w-7 h-7 rounded-lg bg-danger-light text-danger flex items-center justify-center hover:opacity-80" title="حذف"><Trash2 size={13} /></button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editId ? 'تعديل عميل' : 'إضافة عميل'}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-sm font-semibold mb-1.5">اسم العميل *</label>
            <input className="w-full px-4 py-2.5 border border-border rounded-xl outline-none focus:border-primary focus:ring-2 focus:ring-primary/20" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="الاسم الكامل" />
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1.5">رقم الهاتف</label>
            <input className="w-full px-4 py-2.5 border border-border rounded-xl outline-none focus:border-primary focus:ring-2 focus:ring-primary/20" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+966 5x xxx xxxx" />
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1.5">البريد الإلكتروني</label>
            <input type="email" className="w-full px-4 py-2.5 border border-border rounded-xl outline-none focus:border-primary focus:ring-2 focus:ring-primary/20" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="email@example.com" />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-sm font-semibold mb-1.5">العنوان</label>
            <input className="w-full px-4 py-2.5 border border-border rounded-xl outline-none focus:border-primary focus:ring-2 focus:ring-primary/20" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="المدينة / الحي" />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-sm font-semibold mb-1.5">ملاحظات</label>
            <textarea className="w-full px-4 py-2.5 border border-border rounded-xl outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 resize-none min-h-[60px]" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="ملاحظات عن العميل..." />
          </div>
        </div>
        <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-border">
          <Button variant="secondary" onClick={() => setModalOpen(false)}>إلغاء</Button>
          <Button onClick={save}>💾 حفظ العميل</Button>
        </div>
      </Modal>

      <Modal open={historyOpen} onClose={() => setHistoryOpen(false)} title={historyData ? `سجل مشتريات: ${historyData.customer.name}` : ''} size="lg">
        {historyData && (
          <>
            <div className="flex gap-4 mb-6 flex-wrap">
              <div className="flex-1 min-w-[140px] bg-card rounded-xl p-4 border border-border/50 border-r-4 border-r-primary">
                <div className="text-xs text-text-secondary">إجمالي الفواتير</div>
                <div className="text-2xl font-extrabold">{historyData.invoices.length}</div>
              </div>
              <div className="flex-1 min-w-[140px] bg-card rounded-xl p-4 border border-border/50 border-r-4 border-r-success">
                <div className="text-xs text-text-secondary">إجمالي المشتريات</div>
                <div className="text-2xl font-extrabold text-success">{fmt(historyData.total)} درهم</div>
              </div>
            </div>
            {historyData.invoices.length === 0 ? (
              <div className="text-center py-8 text-text-secondary">لا توجد فواتير لهذا العميل</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-right">
                  <thead>
                    <tr className="bg-gray-50 border-b-2 border-border">
                      <th className="px-4 py-3 text-xs font-bold text-text-secondary">رقم الفاتورة</th>
                      <th className="px-4 py-3 text-xs font-bold text-text-secondary">التاريخ</th>
                      <th className="px-4 py-3 text-xs font-bold text-text-secondary">الإجمالي</th>
                      <th className="px-4 py-3 text-xs font-bold text-text-secondary">الحالة</th>
                    </tr>
                  </thead>
                  <tbody>
                    {historyData.invoices.map((inv) => {
                      const t = getInvTotal(inv);
                      return (
                        <tr key={inv.id} className="border-b border-border">
                          <td className="px-4 py-3 text-sm font-semibold">{inv.number}</td>
                          <td className="px-4 py-3 text-sm text-text-secondary">{inv.date}</td>
                          <td className="px-4 py-3 text-sm font-bold">{fmt(t.grand)} درهم</td>
                          <td className="px-4 py-3">
                            <Badge variant={inv.status === 'paid' ? 'success' : inv.status === 'pending' ? 'warning' : 'danger'}>
                              {inv.status === 'paid' ? 'مدفوعة' : inv.status === 'pending' ? 'معلقة' : 'ملغاة'}
                            </Badge>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </Modal>
    </div>
  );
}
