import { useState, useEffect } from 'react';
import { Plus, Edit3, Trash2 } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import Button from '../components/ui/Button';
import EmptyState from '../components/ui/EmptyState';
import { toast } from '../components/ui/Toast';
import { uid } from '../utils/format';

export default function UsersPage() {
  const { currentUser, getUsers, setUsers } = useApp();
  const [users, setUsersState] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState({ name: '', username: '', password: '', role: 'employee' });

  useEffect(() => {
    setUsersState(getUsers());
  }, [getUsers]);

  const openModal = (id = null) => {
    if (id) {
      const u = users.find((x) => x.id === id);
      if (u) setForm({ name: u.name, username: u.username, password: '', role: u.role });
      setEditId(id);
    } else {
      setForm({ name: '', username: '', password: '', role: 'employee' });
      setEditId(null);
    }
    setModalOpen(true);
  };

  const save = () => {
    if (!form.name.trim() || !form.username.trim()) { toast('أدخل الاسم واسم المستخدم', 'error'); return; }
    const id = editId || uid();
    const list = getUsers();
    const existing = list.find((u) => u.id === id);
    const obj = { id, name: form.name.trim(), username: form.username.trim(), password: form.password || (existing ? existing.password : ''), role: form.role };
    const idx = list.findIndex((u) => u.id === id);
    if (idx >= 0) list[idx] = obj;
    else list.push(obj);
    setUsers(list);
    setUsersState(list);
    setModalOpen(false);
    toast(editId ? 'تم تعديل المستخدم ✓' : 'تم إضافة المستخدم ✓', 'success');
  };

  const remove = (id) => {
    if (id === currentUser?.id) { toast('لا يمكن حذف المستخدم الحالي', 'error'); return; }
    if (!confirm('حذف هذا المستخدم؟')) return;
    const list = getUsers().filter((u) => u.id !== id);
    setUsers(list);
    setUsersState(list);
    toast('تم حذف المستخدم', 'warn');
  };

  return (
    <div className="space-y-5 animate-in">
      <div className="flex justify-between items-center">
        <div />
        <Button icon={<Plus size={16} />} onClick={() => openModal()}>إضافة مستخدم</Button>
      </div>

      <Card padding={false}>
        <div className="overflow-x-auto">
          <table className="w-full text-right">
            <thead>
              <tr className="bg-gray-50 border-b-2 border-border">
                <th className="px-4 py-3.5 text-xs font-bold text-text-secondary">#</th>
                <th className="px-4 py-3.5 text-xs font-bold text-text-secondary">الاسم</th>
                <th className="px-4 py-3.5 text-xs font-bold text-text-secondary">اسم المستخدم</th>
                <th className="px-4 py-3.5 text-xs font-bold text-text-secondary">الدور</th>
                <th className="px-4 py-3.5 text-xs font-bold text-text-secondary">الإجراءات</th>
              </tr>
            </thead>
            <tbody>
              {users.length === 0 ? (
                <tr><td colSpan={5} className="text-center py-12 text-text-secondary">لا يوجد مستخدمون</td></tr>
              ) : (
                users.map((u, i) => (
                  <tr key={u.id} className="border-b border-border hover:bg-gray-50/50 transition-colors">
                    <td className="px-4 py-3 text-sm text-text-secondary">{i + 1}</td>
                    <td className="px-4 py-3 text-sm font-semibold">{u.name}</td>
                    <td className="px-4 py-3 text-sm text-text-secondary">{u.username}</td>
                    <td className="px-4 py-3"><Badge variant={u.role === 'admin' ? 'purple' : 'blue'}>{u.role === 'admin' ? 'مدير' : 'موظف مبيعات'}</Badge></td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1.5">
                        <button onClick={() => openModal(u.id)} className="w-7 h-7 rounded-lg bg-primary-light text-primary flex items-center justify-center hover:opacity-80"><Edit3 size={13} /></button>
                        {u.id !== currentUser?.id && (
                          <button onClick={() => remove(u.id)} className="w-7 h-7 rounded-lg bg-danger-light text-danger flex items-center justify-center hover:opacity-80"><Trash2 size={13} /></button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editId ? 'تعديل مستخدم' : 'إضافة مستخدم'}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-sm font-semibold mb-1.5">الاسم الكامل *</label>
            <input className="w-full px-4 py-2.5 border border-border rounded-xl outline-none focus:border-primary focus:ring-2 focus:ring-primary/20" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="الاسم" />
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1.5">اسم المستخدم *</label>
            <input className="w-full px-4 py-2.5 border border-border rounded-xl outline-none focus:border-primary focus:ring-2 focus:ring-primary/20" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} placeholder="username" />
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1.5">{editId ? 'كلمة المرور (اتركه فارغًا إن لم ترد التغيير)' : 'كلمة المرور *'}</label>
            <input type="password" className="w-full px-4 py-2.5 border border-border rounded-xl outline-none focus:border-primary focus:ring-2 focus:ring-primary/20" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="كلمة المرور" />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-sm font-semibold mb-1.5">الدور</label>
            <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="w-full px-4 py-2.5 border border-border rounded-xl bg-card text-sm outline-none focus:border-primary">
              <option value="admin">مدير</option>
              <option value="employee">موظف مبيعات</option>
            </select>
          </div>
        </div>
        <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-border">
          <Button variant="secondary" onClick={() => setModalOpen(false)}>إلغاء</Button>
          <Button onClick={save}>💾 حفظ</Button>
        </div>
      </Modal>
    </div>
  );
}
