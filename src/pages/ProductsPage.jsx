import { useState, useEffect, useMemo } from 'react';
import { Plus, Edit3, Trash2, Search, AlertCircle } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import Button from '../components/ui/Button';
import SearchInput from '../components/ui/SearchInput';
import EmptyState from '../components/ui/EmptyState';
import { toast } from '../components/ui/Toast';
import { fmt, uid } from '../utils/format';

const PRODUCT_ICONS = ['📦', '💻', '🖨️', '📱', '🖥️', '⌨️', '🎧', '📷'];

export default function ProductsPage() {
  const { getProducts, setProducts, getSettings } = useApp();
  const [products, setProductsState] = useState([]);
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState({ name: '', category: '', unit: '', cost: '', price: '', qty: '', minQty: '5', img: '', notes: '' });

  useEffect(() => {
    setProductsState(getProducts());
  }, [getProducts]);

  const cats = useMemo(() => [...new Set(products.map((p) => p.category).filter(Boolean))], [products]);

  const filtered = useMemo(() => {
    let list = products;
    if (search) list = list.filter((p) => p.name.includes(search) || (p.category || '').includes(search));
    if (catFilter) list = list.filter((p) => p.category === catFilter);
    return list;
  }, [products, search, catFilter]);

  const settings = getSettings();
  const alertThreshold = settings.stockAlert || 5;

  const openModal = (id = null) => {
    if (id) {
      const p = products.find((x) => x.id === id);
      if (p) {
        setForm({ name: p.name, category: p.category || '', unit: p.unit || '', cost: p.cost || '', price: p.price, qty: p.qty, minQty: p.minQty || '5', img: p.img || '', notes: p.notes || '' });
        setEditId(id);
      }
    } else {
      setForm({ name: '', category: '', unit: '', cost: '', price: '', qty: '', minQty: '5', img: '', notes: '' });
      setEditId(null);
    }
    setModalOpen(true);
  };

  const save = () => {
    if (!form.name.trim()) { toast('أدخل اسم المنتج', 'error'); return; }
    const id = editId || uid();
    const list = getProducts();
    const obj = {
      id,
      name: form.name.trim(),
      category: form.category.trim(),
      unit: form.unit.trim(),
      cost: parseFloat(form.cost) || 0,
      price: parseFloat(form.price) || 0,
      qty: parseInt(form.qty) || 0,
      minQty: parseInt(form.minQty) || 5,
      img: form.img.trim(),
      notes: form.notes.trim(),
    };
    const idx = list.findIndex((p) => p.id === id);
    if (idx >= 0) list[idx] = obj;
    else list.push(obj);
    setProducts(list);
    setProductsState(list);
    setModalOpen(false);
    toast(editId ? 'تم تعديل المنتج ✓' : 'تم إضافة المنتج ✓', 'success');
  };

  const remove = (id) => {
    if (!confirm('هل تريد حذف هذا المنتج؟')) return;
    const list = getProducts().filter((p) => p.id !== id);
    setProducts(list);
    setProductsState(list);
    toast('تم حذف المنتج', 'warn');
  };

  const handleImgUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let w = img.width, h = img.height;
        const MAX = 300;
        if (w > h) { if (w > MAX) { h = h * MAX / w; w = MAX; } } else { if (h > MAX) { w = w * MAX / h; h = MAX; } }
        canvas.width = w; canvas.height = h;
        canvas.getContext('2d').drawImage(img, 0, 0, w, h);
        setForm({ ...form, img: canvas.toDataURL('image/jpeg', 0.7) });
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-5 animate-in">
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
        <SearchInput value={search} onChange={setSearch} placeholder="بحث عن منتج..." />
        <select
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value)}
          className="px-4 py-2.5 border border-border rounded-xl bg-card text-sm outline-none focus:border-primary"
        >
          <option value="">كل الفئات</option>
          {cats.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <Button icon={<Plus size={16} />} onClick={() => openModal()}>إضافة منتج</Button>
      </div>

      {filtered.length === 0 ? (
        <Card>
          <EmptyState icon="📦" title={products.length === 0 ? 'لا توجد منتجات' : 'لا توجد نتائج'} description={products.length === 0 ? 'أضف منتجك الأول' : 'حاول تغيير معايير البحث'} />
        </Card>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {filtered.map((p) => {
            const isLow = p.qty <= (p.minQty || alertThreshold);
            return (
              <div key={p.id} className="bg-card rounded-2xl overflow-hidden shadow-sm border border-border/50 hover:shadow-lg hover:-translate-y-1 transition-all duration-200 group">
                <div className="h-32 bg-gray-50 flex items-center justify-center text-5xl overflow-hidden">
                  {p.img ? (
                    <img src={p.img} alt={p.name} className="w-full h-full object-cover" />
                  ) : (
                    PRODUCT_ICONS[p.id % PRODUCT_ICONS.length]
                  )}
                </div>
                <div className="p-3.5">
                  <h4 className="text-sm font-bold truncate">{p.name}</h4>
                  <div className="text-xs text-text-secondary mt-0.5">{p.category || 'غير مصنف'}{p.unit ? ` · ${p.unit}` : ''}</div>
                  <div className="text-lg font-extrabold text-primary mt-1.5">{fmt(p.price)}</div>
                  <div className={`text-xs mt-1 flex items-center gap-1 ${isLow ? 'text-danger' : 'text-text-secondary'}`}>
                    {isLow ? <AlertCircle size={12} /> : '✅'} المخزون: {p.qty} {p.unit || ''}
                  </div>
                  <div className="flex gap-1.5 mt-2.5 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => openModal(p.id)} className="w-7 h-7 rounded-lg bg-primary-light text-primary flex items-center justify-center hover:opacity-80"><Edit3 size={13} /></button>
                    <button onClick={() => remove(p.id)} className="w-7 h-7 rounded-lg bg-danger-light text-danger flex items-center justify-center hover:opacity-80"><Trash2 size={13} /></button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editId ? 'تعديل منتج' : 'إضافة منتج'}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-sm font-semibold mb-1.5">اسم المنتج *</label>
            <input className="w-full px-4 py-2.5 border border-border rounded-xl outline-none focus:border-primary focus:ring-2 focus:ring-primary/20" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="أدخل اسم المنتج" />
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1.5">الفئة</label>
            <input className="w-full px-4 py-2.5 border border-border rounded-xl outline-none focus:border-primary focus:ring-2 focus:ring-primary/20" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder="إلكترونيات" list="cat-list" />
            <datalist id="cat-list">{cats.map((c) => <option key={c} value={c} />)}</datalist>
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1.5">الوحدة</label>
            <input className="w-full px-4 py-2.5 border border-border rounded-xl outline-none focus:border-primary focus:ring-2 focus:ring-primary/20" value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} placeholder="قطعة / كيلو" />
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1.5">سعر الشراء</label>
            <input type="number" className="w-full px-4 py-2.5 border border-border rounded-xl outline-none focus:border-primary focus:ring-2 focus:ring-primary/20" value={form.cost} onChange={(e) => setForm({ ...form, cost: e.target.value })} placeholder="0.00" />
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1.5">سعر البيع *</label>
            <input type="number" className="w-full px-4 py-2.5 border border-border rounded-xl outline-none focus:border-primary focus:ring-2 focus:ring-primary/20" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="0.00" />
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1.5">الكمية</label>
            <input type="number" className="w-full px-4 py-2.5 border border-border rounded-xl outline-none focus:border-primary focus:ring-2 focus:ring-primary/20" value={form.qty} onChange={(e) => setForm({ ...form, qty: e.target.value })} placeholder="0" />
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1.5">الحد الأدنى</label>
            <input type="number" className="w-full px-4 py-2.5 border border-border rounded-xl outline-none focus:border-primary focus:ring-2 focus:ring-primary/20" value={form.minQty} onChange={(e) => setForm({ ...form, minQty: e.target.value })} placeholder="5" />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-sm font-semibold mb-1.5">صورة المنتج</label>
            <div className="flex items-center gap-3">
              <label className="px-4 py-2.5 bg-primary-light text-primary rounded-xl cursor-pointer font-semibold text-sm border-2 border-dashed border-primary/40 hover:bg-primary/10 transition-colors">
                📷 اختر صورة
                <input type="file" accept="image/*" className="hidden" onChange={handleImgUpload} />
              </label>
              <div className="w-14 h-14 rounded-xl bg-gray-50 border border-border flex items-center justify-center text-2xl overflow-hidden">
                {form.img ? <img src={form.img} className="w-full h-full object-cover" /> : '📦'}
              </div>
            </div>
          </div>
          <div className="sm:col-span-2">
            <label className="block text-sm font-semibold mb-1.5">ملاحظات</label>
            <textarea className="w-full px-4 py-2.5 border border-border rounded-xl outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 resize-none min-h-[60px]" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="ملاحظات إضافية..." />
          </div>
        </div>
        <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-border">
          <Button variant="secondary" onClick={() => setModalOpen(false)}>إلغاء</Button>
          <Button onClick={save}>💾 حفظ المنتج</Button>
        </div>
      </Modal>
    </div>
  );
}
