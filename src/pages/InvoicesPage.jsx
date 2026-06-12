import { useState, useEffect, useMemo } from 'react';
import { Plus, Eye, Printer, Trash2, Search, Download, FileText } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import Button from '../components/ui/Button';
import SearchInput from '../components/ui/SearchInput';
import EmptyState from '../components/ui/EmptyState';
import { toast } from '../components/ui/Toast';
import { fmt, uid, today, getInvTotal, statusMap, methodMap } from '../utils/format';

export default function InvoicesPage({ onNavigate }) {
  const { getInvoices, setInvoices, getCustomers, getProducts, setProducts, getSettings } = useApp();
  const [invoices, setInvoicesState] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [viewInv, setViewInv] = useState(null);
  const [invForm, setInvForm] = useState({ customerId: '', date: today(), payStatus: 'paid', payMethod: 'cash', notes: '' });
  const [invRows, setInvRows] = useState([]);
  const [printMenuId, setPrintMenuId] = useState(null);

  useEffect(() => {
    setInvoicesState(getInvoices());
  }, [getInvoices]);

  const customers = getCustomers();
  const products = getProducts();

  const filtered = useMemo(() => {
    let list = invoices;
    if (search) {
      list = list.filter((inv) => {
        const c = customers.find((x) => x.id === inv.customerId);
        return inv.number.includes(search) || (c && c.name.includes(search));
      });
    }
    if (statusFilter) list = list.filter((inv) => inv.status === statusFilter);
    return [...list].sort((a, b) => b.id - a.id);
  }, [invoices, search, statusFilter, customers]);

  const openNew = () => {
    setInvForm({ customerId: '', date: today(), payStatus: 'paid', payMethod: 'cash', notes: '' });
    setInvRows([{ productId: '', qty: 1, price: 0 }]);
    setModalOpen(true);
  };

  const addRow = () => {
    setInvRows([...invRows, { productId: '', qty: 1, price: 0 }]);
  };

  const updateRow = (index, field, value) => {
    const rows = [...invRows];
    rows[index][field] = value;
    if (field === 'productId') {
      const prod = products.find((p) => p.id === parseInt(value));
      if (prod) rows[index].price = prod.price;
    }
    setInvRows(rows);
  };

  const removeRow = (index) => {
    if (invRows.length <= 1) return;
    setInvRows(invRows.filter((_, i) => i !== index));
  };

  const calcSubtotal = () => invRows.reduce((s, r) => s + (parseFloat(r.qty) || 0) * (parseFloat(r.price) || 0), 0);

  const saveInvoice = () => {
    if (!invForm.customerId) { toast('اختر العميل', 'error'); return; }
    const validRows = invRows.filter((r) => r.productId);
    if (validRows.length === 0) { toast('أضف منتجًا واحدًا على الأقل', 'error'); return; }

    const list = getInvoices();
    const num = 'INV-' + String(list.length + 1).padStart(3, '0');
    const items = validRows.map((r) => {
      const prod = products.find((p) => p.id === parseInt(r.productId));
      const qty = parseFloat(r.qty) || 1;
      const price = parseFloat(r.price) || 0;
      if (prod) {
        const prods = getProducts();
        const idx = prods.findIndex((p) => p.id === prod.id);
        if (idx >= 0) { prods[idx].qty = Math.max(0, prods[idx].qty - qty); setProducts(prods); }
      }
      return { productId: parseInt(r.productId), name: prod ? prod.name : '', qty, price, disc: 0 };
    });

    const inv = { id: uid(), number: num, customerId: parseInt(invForm.customerId), date: invForm.date, status: invForm.payStatus, payMethod: invForm.payMethod, items, taxRate: 0, discRate: 0, notes: invForm.notes };
    list.push(inv);
    setInvoices(list);
    setInvoicesState(list);
    setModalOpen(false);
    toast(`تم حفظ الفاتورة ${num} ✓`, 'success');
  };

  const deleteInv = (id) => {
    if (!confirm('هل تريد حذف هذه الفاتورة؟')) return;
    const list = getInvoices().filter((inv) => inv.id !== id);
    setInvoices(list);
    setInvoicesState(list);
    toast('تم حذف الفاتورة', 'warn');
  };

  const openViewInv = (id) => {
    const inv = getInvoices().find((x) => x.id === id);
    if (inv) { setViewInv(inv); setViewModalOpen(true); }
  };

  const buildInvoiceHTML = (inv) => {
    const c = customers.find((x) => x.id === inv.customerId);
    const s = getSettings();
    const t = getInvTotal(inv);
    return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head><meta charset="UTF-8"><title>فاتورة ${inv.number}</title>
<style>
  *{margin:0;padding:0;box-sizing:border-box}
  body{font-family:Cairo,'Segoe UI',sans-serif;direction:rtl;padding:30px;font-size:13px;color:#111}
  .hdr{display:flex;justify-content:space-between;margin-bottom:24px;padding-bottom:16px;border-bottom:2px solid #2563EB;flex-wrap:wrap;gap:12px}
  .hdr .co{font-size:20px;font-weight:800}
  .hdr .sub{font-size:11px;color:#666;margin-top:4px}
  .hdr .inv-info{text-align:left}
  .hdr .inv-info .title{font-size:18px;font-weight:800;color:#2563EB}
  .hdr .inv-info .row{font-size:12px;margin-top:2px}
  .cust{border-right:4px solid #2563EB;background:#f8fafc;padding:12px 14px;border-radius:8px;margin-bottom:20px}
  .cust .lbl{font-size:11px;color:#888}
  .cust .nm{font-size:14px;font-weight:700}
  .cust .inf{font-size:11px;color:#666;margin-top:2px}
  table{width:100%;border-collapse:collapse;margin-bottom:16px}
  thead tr{background:#0f172a;color:#fff}
  thead th{padding:9px 10px;text-align:right;font-size:12px}
  tbody tr{border-bottom:1px solid #e2e8f0}
  tbody td{padding:8px 10px;font-size:12px}
  .tot{max-width:260px;margin-right:auto}
  .tot .row{display:flex;justify-content:space-between;padding:7px 12px;font-size:13px;border-bottom:1px solid #e2e8f0}
  .tot .grand{background:#2563EB;color:#fff;font-size:15px;font-weight:800;border-bottom:none}
  .notes{background:#fffbeb;border:1px solid #f59e0b;border-radius:8px;padding:10px;margin-top:12px;font-size:12px}
  .ftr{text-align:center;margin-top:24px;padding-top:12px;border-top:1px dashed #ccc;font-size:11px;color:#888}
  @media print{body{padding:15px}}
</style></head>
<body>
  <div class="hdr">
    <div><div class="co">${s.company || 'الشركة'}</div><div class="sub">${s.address || ''}${s.phone ? '<br>هاتف: '+s.phone : ''}${s.email ? '<br>'+s.email : ''}</div></div>
    <div class="inv-info"><div class="title">فاتورة</div><div class="row"><strong>رقم:</strong> ${inv.number}</div><div class="row"><strong>التاريخ:</strong> ${inv.date}</div><div class="row"><strong>طريقة الدفع:</strong> ${methodMap[inv.payMethod] || inv.payMethod || '—'}</div></div>
  </div>
  <div class="cust">
    <div class="lbl">فاتورة إلى</div>
    <div class="nm">${c ? c.name : 'عميل'}</div>
    ${c?.phone ? `<div class="inf">📞 ${c.phone}</div>` : ''}
    ${c?.address ? `<div class="inf">📍 ${c.address}</div>` : ''}
  </div>
  <table>
    <thead><tr><th>#</th><th>المنتج</th><th>الكمية</th><th>السعر</th><th>الإجمالي</th></tr></thead>
    <tbody>${inv.items.map((it, i) => `<tr><td>${i+1}</td><td>${it.name}</td><td>${it.qty}</td><td>${fmt(it.price)}</td><td><strong>${fmt(it.qty * it.price)}</strong></td></tr>`).join('')}</tbody>
  </table>
  <div class="tot">
    <div class="row"><span>المجموع الفرعي</span><span>${fmt(t.sub)}</span></div>
    <div class="row grand"><span>الإجمالي النهائي</span><span>${fmt(t.grand)}</span></div>
  </div>
  ${inv.notes ? `<div class="notes"><strong>ملاحظات:</strong> ${inv.notes}</div>` : ''}
  <div class="ftr">شكرًا لتعاملكم معنا · ${s.company || ''}</div>
</body></html>`;
  };

  const printInvoice = (id) => {
    setPrintMenuId(null);
    const inv = getInvoices().find((x) => x.id === id);
    if (!inv) return;
    const printWindow = window.open('', '_blank');
    printWindow.document.write(buildInvoiceHTML(inv));
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => printWindow.print(), 300);
  };

  const downloadInvoice = (id) => {
    setPrintMenuId(null);
    const inv = getInvoices().find((x) => x.id === id);
    if (!inv) return;
    const blob = new Blob([buildInvoiceHTML(inv)], { type: 'text/html;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${inv.number}.html`;
    a.click();
    URL.revokeObjectURL(a.href);
    toast(`تم تحميل ${inv.number} ✓`, 'success');
  };

  return (
    <div className="space-y-5 animate-in">
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
        <SearchInput value={search} onChange={setSearch} placeholder="بحث بالرقم أو العميل..." />
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="px-4 py-2.5 border border-border rounded-xl bg-card text-sm outline-none focus:border-primary">
          <option value="">كل الحالات</option>
          <option value="paid">مدفوعة</option>
          <option value="pending">معلقة</option>
          <option value="cancelled">ملغاة</option>
        </select>
        <Button icon={<Plus size={16} />} onClick={openNew}>فاتورة جديدة</Button>
      </div>

      <Card padding={false}>
        <div className="overflow-x-auto">
          <table className="w-full text-right">
            <thead>
              <tr className="bg-gray-50 border-b-2 border-border">
                <th className="px-4 py-3.5 text-xs font-bold text-text-secondary">رقم الفاتورة</th>
                <th className="px-4 py-3.5 text-xs font-bold text-text-secondary">العميل</th>
                <th className="px-4 py-3.5 text-xs font-bold text-text-secondary">التاريخ</th>
                <th className="px-4 py-3.5 text-xs font-bold text-text-secondary">طريقة الدفع</th>
                <th className="px-4 py-3.5 text-xs font-bold text-text-secondary">الإجمالي</th>
                <th className="px-4 py-3.5 text-xs font-bold text-text-secondary">الحالة</th>
                <th className="px-4 py-3.5 text-xs font-bold text-text-secondary">الإجراءات</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={7} className="text-center py-12 text-text-secondary">لا توجد فواتير</td></tr>
              ) : (
                filtered.map((inv) => {
                  const c = customers.find((x) => x.id === inv.customerId);
                  const t = getInvTotal(inv);
                  const s = statusMap[inv.status] || { label: inv.status, color: 'gray' };
                  return (
                    <tr key={inv.id} className="border-b border-border hover:bg-gray-50/50 transition-colors">
                      <td className="px-4 py-3 text-sm font-semibold">{inv.number}</td>
                      <td className="px-4 py-3 text-sm">{c ? c.name : '—'}</td>
                      <td className="px-4 py-3 text-sm text-text-secondary">{inv.date}</td>
                      <td className="px-4 py-3 text-sm text-text-secondary">{methodMap[inv.payMethod] || inv.payMethod || '—'}</td>
                      <td className="px-4 py-3 text-sm font-bold">{fmt(t.grand)} درهم</td>
                      <td className="px-4 py-3"><Badge variant={s.color}>{s.label}</Badge></td>
                      <td className="px-4 py-3 relative">
                        <div className="flex gap-1.5">
                          <button onClick={() => openViewInv(inv.id)} className="w-7 h-7 rounded-lg bg-success-light text-success flex items-center justify-center hover:opacity-80"><Eye size={13} /></button>
                          <button onClick={() => setPrintMenuId(printMenuId === inv.id ? null : inv.id)} className="w-7 h-7 rounded-lg bg-warning-light text-warning flex items-center justify-center hover:opacity-80"><Printer size={13} /></button>
                          <button onClick={() => deleteInv(inv.id)} className="w-7 h-7 rounded-lg bg-danger-light text-danger flex items-center justify-center hover:opacity-80"><Trash2 size={13} /></button>
                        </div>
                        {printMenuId === inv.id && (
                          <>
                            <div className="fixed inset-0 z-10" onClick={() => setPrintMenuId(null)} />
                            <div className="absolute left-0 top-full mt-1 w-44 bg-card rounded-xl shadow-lg border border-border z-20 animate-in overflow-hidden">
                              <button onClick={() => printInvoice(inv.id)} className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-right hover:bg-gray-50 transition-colors">
                                <Printer size={15} className="text-text-secondary" /> طباعة
                              </button>
                              <button onClick={() => downloadInvoice(inv.id)} className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-right hover:bg-gray-50 transition-colors border-t border-border">
                                <Download size={15} className="text-text-secondary" /> تحميل PDF / HTML
                              </button>
                            </div>
                          </>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="إنشاء فاتورة جديدة" size="xl">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div>
            <label className="block text-sm font-semibold mb-1.5">العميل</label>
            <select value={invForm.customerId} onChange={(e) => setInvForm({ ...invForm, customerId: e.target.value })} className="w-full px-4 py-2.5 border border-border rounded-xl bg-card text-sm outline-none focus:border-primary">
              <option value="">-- اختر العميل --</option>
              {customers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1.5">التاريخ</label>
            <input type="date" value={invForm.date} onChange={(e) => setInvForm({ ...invForm, date: e.target.value })} className="w-full px-4 py-2.5 border border-border rounded-xl bg-card text-sm outline-none focus:border-primary" />
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1.5">حالة الدفع</label>
            <select value={invForm.payStatus} onChange={(e) => setInvForm({ ...invForm, payStatus: e.target.value })} className="w-full px-4 py-2.5 border border-border rounded-xl bg-card text-sm outline-none focus:border-primary">
              <option value="paid">مدفوعة</option>
              <option value="pending">معلقة</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1.5">طريقة الدفع</label>
            <select value={invForm.payMethod} onChange={(e) => setInvForm({ ...invForm, payMethod: e.target.value })} className="w-full px-4 py-2.5 border border-border rounded-xl bg-card text-sm outline-none focus:border-primary">
              <option value="cash">نقدي</option>
              <option value="card">بطاقة</option>
              <option value="transfer">تحويل</option>
            </select>
          </div>
        </div>

        <div className="flex items-center justify-between mb-3">
          <span className="font-bold text-sm">المنتجات</span>
          <Button variant="secondary" size="sm" onClick={addRow}>+ إضافة منتج</Button>
        </div>

        <div className="overflow-x-auto mb-4">
          <table className="w-full text-right">
            <thead>
              <tr className="bg-gray-50 border-b-2 border-border">
                <th className="px-3 py-2.5 text-xs font-bold text-text-secondary min-w-[180px]">المنتج</th>
                <th className="px-3 py-2.5 text-xs font-bold text-text-secondary min-w-[70px]">الكمية</th>
                <th className="px-3 py-2.5 text-xs font-bold text-text-secondary min-w-[90px]">السعر</th>
                <th className="px-3 py-2.5 text-xs font-bold text-text-secondary min-w-[90px]">الإجمالي</th>
                <th className="px-3 py-2.5 w-10"></th>
              </tr>
            </thead>
            <tbody>
              {invRows.map((row, i) => {
                const lineTotal = (parseFloat(row.qty) || 0) * (parseFloat(row.price) || 0);
                return (
                  <tr key={i} className="border-b border-border">
                    <td className="px-3 py-2">
                      <select value={row.productId} onChange={(e) => updateRow(i, 'productId', e.target.value)} className="w-full px-3 py-2 border border-border rounded-lg text-sm outline-none focus:border-primary bg-card">
                        <option value="">-- اختر --</option>
                        {products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                      </select>
                    </td>
                    <td className="px-3 py-2"><input type="number" min="1" value={row.qty} onChange={(e) => updateRow(i, 'qty', e.target.value)} className="w-16 px-2 py-2 border border-border rounded-lg text-sm outline-none focus:border-primary" /></td>
                    <td className="px-3 py-2"><input type="number" min="0" step="0.01" value={row.price} onChange={(e) => updateRow(i, 'price', e.target.value)} className="w-20 px-2 py-2 border border-border rounded-lg text-sm outline-none focus:border-primary" /></td>
                    <td className="px-3 py-2 text-sm font-bold">{fmt(lineTotal)}</td>
                    <td className="px-3 py-2">
                      {invRows.length > 1 && (
                        <button onClick={() => removeRow(i)} className="w-7 h-7 rounded-lg bg-danger-light text-danger flex items-center justify-center">✕</button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="mr-auto max-w-[260px] space-y-2 border border-border rounded-xl p-4">
          <div className="flex justify-between text-sm"><span>المجموع الفرعي</span><span>{fmt(calcSubtotal())} درهم</span></div>
          <div className="flex justify-between text-lg font-extrabold text-primary border-t-2 border-primary pt-2"><span>الإجمالي النهائي</span><span>{fmt(calcSubtotal())} درهم</span></div>
        </div>

        <div className="mt-4">
          <label className="block text-sm font-semibold mb-1.5">ملاحظات الفاتورة</label>
          <textarea value={invForm.notes} onChange={(e) => setInvForm({ ...invForm, notes: e.target.value })} className="w-full px-4 py-2.5 border border-border rounded-xl outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 resize-none min-h-[60px]" placeholder="ملاحظات أو شروط..." />
        </div>

        <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-border">
          <Button variant="secondary" onClick={() => setModalOpen(false)}>إلغاء</Button>
          <Button onClick={saveInvoice}>💾 حفظ الفاتورة</Button>
        </div>
      </Modal>

      <Modal open={viewModalOpen} onClose={() => setViewModalOpen(false)} title={viewInv ? `فاتورة رقم ${viewInv.number}` : ''} size="lg">
        {viewInv && <InvoiceView inv={viewInv} customers={customers} settings={getSettings()} />}
        {viewInv && (
          <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-border">
            <Button variant="secondary" onClick={() => setViewModalOpen(false)}>إغلاق</Button>
            <Button icon={<Printer size={15} />} onClick={() => { const id = viewInv.id; setViewModalOpen(false); setTimeout(() => printInvoice(id), 200); }}>🖨️ طباعة</Button>
            <Button icon={<Download size={15} />} onClick={() => { const id = viewInv.id; downloadInvoice(id); }}>تحميل</Button>
          </div>
        )}
      </Modal>
    </div>
  );
}

function InvoiceView({ inv, customers, settings }) {
  const c = customers.find((x) => x.id === inv.customerId);
  const t = getInvTotal(inv);
  const s = statusMap[inv.status] || { label: inv.status, color: 'gray' };

  return (
    <div className="max-w-full">
      <div className="flex justify-between items-start flex-wrap gap-4 mb-6">
        <div>
          <div className="text-xl font-extrabold text-text">{settings.company || 'الشركة'}</div>
          <div className="text-xs text-text-secondary mt-1">{settings.address || ''}</div>
          <div className="text-xs text-text-secondary">{settings.phone || ''} {settings.phone && settings.email ? '|' : ''} {settings.email || ''}</div>
        </div>
        <div className="text-left">
          <div className="text-lg font-extrabold text-primary">فاتورة</div>
          <div className="text-xs mt-1"><strong>رقم:</strong> {inv.number}</div>
          <div className="text-xs"><strong>التاريخ:</strong> {inv.date}</div>
          <div className="text-xs"><strong>الحالة:</strong> <Badge variant={s.color}>{s.label}</Badge></div>
        </div>
      </div>

      <div className="bg-gray-50 rounded-xl p-4 mb-5">
        <div className="text-xs text-text-secondary mb-1">فاتورة إلى</div>
        <div className="font-bold">{c ? c.name : 'عميل'}</div>
        {c?.phone && <div className="text-xs text-text-secondary">📞 {c.phone}</div>}
        {c?.address && <div className="text-xs text-text-secondary">📍 {c.address}</div>}
      </div>

      <table className="w-full mb-4">
        <thead>
          <tr className="bg-sidebar text-white">
            <th className="px-3 py-2.5 text-xs text-right">#</th>
            <th className="px-3 py-2.5 text-xs text-right">المنتج</th>
            <th className="px-3 py-2.5 text-xs text-right">الكمية</th>
            <th className="px-3 py-2.5 text-xs text-right">السعر</th>
            <th className="px-3 py-2.5 text-xs text-right">الإجمالي</th>
          </tr>
        </thead>
        <tbody>
          {inv.items.map((it, i) => (
            <tr key={i} className="border-b border-border">
              <td className="px-3 py-2.5 text-sm">{i + 1}</td>
              <td className="px-3 py-2.5 text-sm">{it.name}</td>
              <td className="px-3 py-2.5 text-sm">{it.qty}</td>
              <td className="px-3 py-2.5 text-sm">{fmt(it.price)} درهم</td>
              <td className="px-3 py-2.5 text-sm font-bold">{fmt(it.qty * it.price)} درهم</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="mr-auto max-w-[260px] border border-border rounded-xl overflow-hidden">
        <div className="flex justify-between px-4 py-2.5 text-sm border-b border-border"><span>المجموع الفرعي</span><span>{fmt(t.sub)} درهم</span></div>
        <div className="flex justify-between px-4 py-3 text-base font-extrabold bg-primary text-white"><span>الإجمالي النهائي</span><span>{fmt(t.grand)} درهم</span></div>
      </div>

      {inv.notes && (
        <div className="mt-4 p-3 bg-warning-light border border-warning/30 rounded-xl text-sm">{inv.notes}</div>
      )}

      <div className="text-center mt-6 pt-4 border-t border-dashed border-border text-xs text-text-secondary">
        شكرًا لتعاملكم معنا · {settings.company || ''}
      </div>
    </div>
  );
}
