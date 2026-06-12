import { useState, useEffect } from 'react';
import { Download, Upload, Trash2, Save } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import Card, { CardHeader, CardTitle } from '../components/ui/Card';
import Button from '../components/ui/Button';
import { toast } from '../components/ui/Toast';
import { today } from '../utils/format';

export default function SettingsPage() {
  const { getSettings, saveSettings } = useApp();
  const [form, setForm] = useState({ company: '', address: '', phone: '', email: '', tax: 15, stockAlert: 5 });

  useEffect(() => {
    const s = getSettings();
    setForm({ company: s.company || '', address: s.address || '', phone: s.phone || '', email: s.email || '', tax: s.tax || 15, stockAlert: s.stockAlert || 5 });
  }, [getSettings]);

  const save = () => {
    saveSettings({
      company: form.company,
      address: form.address,
      phone: form.phone,
      email: form.email,
      tax: parseFloat(form.tax) || 15,
      stockAlert: parseInt(form.stockAlert) || 5,
    });
    toast('تم حفظ الإعدادات ✓', 'success');
  };

  const backup = () => {
    const keys = ['users', 'products', 'customers', 'invoices', 'expenses', 'settings'];
    const data = {};
    keys.forEach((k) => {
      try { data[k] = JSON.parse(localStorage.getItem('sms_' + k)); } catch {}
    });
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `backup-${today()}.json`;
    a.click();
    toast('تم تحميل النسخة الاحتياطية ✓', 'success');
  };

  const restore = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target.result);
        ['users', 'products', 'customers', 'invoices', 'expenses'].forEach((k) => {
          if (data[k]) localStorage.setItem('sms_' + k, JSON.stringify(data[k]));
        });
        if (data.settings) localStorage.setItem('sms_settings', JSON.stringify(data.settings));
        toast('تم استعادة البيانات بنجاح ✓', 'success');
        setTimeout(() => location.reload(), 1500);
      } catch {
        toast('ملف غير صالح', 'error');
      }
    };
    reader.readAsText(file);
  };

  const clearAll = () => {
    if (!confirm('هل أنت متأكد؟ سيتم حذف جميع البيانات نهائيًا!')) return;
    ['products', 'customers', 'invoices', 'expenses'].forEach((k) => localStorage.setItem('sms_' + k, '[]'));
    localStorage.removeItem('sms_initialized');
    toast('تم مسح البيانات', 'warn');
    setTimeout(() => location.reload(), 1500);
  };

  return (
    <div className="space-y-6 animate-in">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>⚙️ إعدادات الشركة</CardTitle>
          </CardHeader>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold mb-1.5">اسم الشركة</label>
              <input className="w-full px-4 py-2.5 border border-border rounded-xl outline-none focus:border-primary focus:ring-2 focus:ring-primary/20" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} placeholder="اسم الشركة" />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1.5">العنوان</label>
              <input className="w-full px-4 py-2.5 border border-border rounded-xl outline-none focus:border-primary focus:ring-2 focus:ring-primary/20" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="عنوان الشركة" />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1.5">الهاتف</label>
              <input className="w-full px-4 py-2.5 border border-border rounded-xl outline-none focus:border-primary focus:ring-2 focus:ring-primary/20" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="رقم الهاتف" />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1.5">البريد الإلكتروني</label>
              <input type="email" className="w-full px-4 py-2.5 border border-border rounded-xl outline-none focus:border-primary focus:ring-2 focus:ring-primary/20" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="البريد الإلكتروني" />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1.5">حد تنبيه المخزون</label>
              <input type="number" className="w-full px-4 py-2.5 border border-border rounded-xl outline-none focus:border-primary focus:ring-2 focus:ring-primary/20" value={form.stockAlert} onChange={(e) => setForm({ ...form, stockAlert: e.target.value })} placeholder="5" />
            </div>
            <Button icon={<Save size={16} />} onClick={save}>💾 حفظ الإعدادات</Button>
          </div>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>💾 النسخ الاحتياطي</CardTitle>
          </CardHeader>
          <div className="space-y-4">
            <p className="text-sm text-text-secondary">احتفظ بنسخة احتياطية من جميع بيانات النظام، أو استعد بياناتك من نسخة سابقة.</p>
            <Button variant="success" className="w-full justify-center" icon={<Download size={16} />} onClick={backup}>⬇️ تحميل نسخة احتياطية</Button>
            <label className="flex items-center justify-center gap-2 px-4 py-2.5 border-2 border-border rounded-xl cursor-pointer text-sm font-semibold text-text-secondary hover:border-primary hover:text-primary transition-all w-full">
              <Upload size={16} />
              ⬆️ استعادة نسخة احتياطية
              <input type="file" accept=".json" className="hidden" onChange={restore} />
            </label>

            <hr className="border-border my-4" />

            <p className="text-xs text-danger mb-2">⚠️ حذف جميع البيانات - لا يمكن التراجع</p>
            <Button variant="danger" className="w-full justify-center" icon={<Trash2 size={16} />} onClick={clearAll}>🗑️ مسح كل البيانات</Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
