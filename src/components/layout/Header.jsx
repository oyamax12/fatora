import { useState } from 'react';
import { Search, Bell, Moon, Sun, Menu, Download, User, Lock, Save } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { toast } from '../ui/Toast';
import Modal from '../ui/Modal';
import Button from '../ui/Button';

export default function Header({ title, onMenuToggle }) {
  const { darkMode, setDarkMode, currentUser, getUsers, setUsers } = useApp();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [profileForm, setProfileForm] = useState({ name: '', username: '', password: '', newPassword: '' });
  const [showNewPass, setShowNewPass] = useState(false);

  const notifications = [
    { id: 1, text: 'تم إضافة فاتورة جديدة INV-004', time: 'منذ 5 دقائق', type: 'info' },
    { id: 2, text: 'تنبيه: مخزون منخفض للمنتج شاشة 24 بوصة', time: 'منذ ساعة', type: 'warning' },
  ];

  const openProfile = () => {
    setProfileForm({
      name: currentUser?.name || '',
      username: currentUser?.username || '',
      password: '',
      newPassword: '',
    });
    setShowNewPass(false);
    setShowUserMenu(false);
    setProfileOpen(true);
  };

  const saveProfile = () => {
    if (!profileForm.name.trim() || !profileForm.username.trim()) {
      toast('أدخل الاسم واسم المستخدم', 'error');
      return;
    }
    const users = getUsers();
    const idx = users.findIndex((u) => u.id === currentUser?.id);
    if (idx === -1) { toast('المستخدم غير موجود', 'error'); return; }

    if (profileForm.password && profileForm.password !== users[idx].password) {
      toast('كلمة المرور الحالية غير صحيحة', 'error');
      return;
    }

    users[idx] = {
      ...users[idx],
      name: profileForm.name.trim(),
      username: profileForm.username.trim(),
      password: profileForm.newPassword || profileForm.password || users[idx].password,
    };
    setUsers(users);

    const updated = { ...currentUser, ...users[idx] };
    sessionStorage.setItem('sms_session', JSON.stringify(updated));
    // Force refresh - reload to update sidebar
    window.location.reload();
  };

  return (
    <>
      <header className="sticky top-0 z-20 bg-[var(--color-card)] border-b border-[var(--color-border)]">
        <div className="flex items-center justify-between px-4 lg:px-6 h-16">
          <div className="flex items-center gap-3">
            <button
              onClick={onMenuToggle}
              className="lg:hidden w-9 h-9 flex items-center justify-center rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
            >
              <Menu size={20} />
            </button>
            <h1 className="text-lg font-bold text-[var(--color-text)]">{title}</h1>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden md:flex relative">
              <Search size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--color-text-secondary)] pointer-events-none" />
              <input
                type="text"
                placeholder="بحث سريع..."
                className="w-56 pr-9 pl-3 py-2 border border-[var(--color-border)] rounded-xl bg-[var(--color-bg)] text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all text-[var(--color-text)]"
              />
            </div>

            <button
              onClick={() => toast('تم عمل نسخ احتياطي بنجاح', 'success')}
              className="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[var(--color-border)] text-sm font-semibold text-[var(--color-text-secondary)] hover:border-primary hover:text-primary transition-all"
            >
              <Download size={15} />
              <span className="hidden lg:inline">نسخ احتياطي</span>
            </button>

            <button
              onClick={() => setDarkMode(!darkMode)}
              className="w-9 h-9 flex items-center justify-center rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 text-[var(--color-text-secondary)] transition-colors"
            >
              {darkMode ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="w-9 h-9 flex items-center justify-center rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 text-[var(--color-text-secondary)] transition-colors relative"
              >
                <Bell size={18} />
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-danger rounded-full text-white text-[9px] font-bold flex items-center justify-center">
                  {notifications.length}
                </span>
              </button>
              {showNotifications && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setShowNotifications(false)} />
                  <div className="absolute left-0 top-full mt-2 w-80 bg-[var(--color-card)] rounded-2xl shadow-lg border border-[var(--color-border)] z-20 animate-in overflow-hidden">
                    <div className="px-4 py-3 border-b border-[var(--color-border)] font-bold text-sm">الإشعارات</div>
                    {notifications.map((n) => (
                      <div key={n.id} className="px-4 py-3 border-b border-[var(--color-border)] last:border-b-0 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                        <div className="text-sm">{n.text}</div>
                        <div className="text-xs text-[var(--color-text-secondary)] mt-1">{n.time}</div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>

            <div className="relative">
              <button
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="w-9 h-9 rounded-full bg-primary text-white flex items-center justify-center text-sm font-bold hover:opacity-90 transition-opacity"
              >
                {currentUser?.name?.[0] || 'م'}
              </button>
              {showUserMenu && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setShowUserMenu(false)} />
                  <div className="absolute left-0 top-full mt-2 w-56 bg-[var(--color-card)] rounded-2xl shadow-lg border border-[var(--color-border)] z-20 animate-in overflow-hidden">
                    <div className="px-4 py-3 border-b border-[var(--color-border)]">
                      <div className="text-sm font-semibold">{currentUser?.name}</div>
                      <div className="text-xs text-[var(--color-text-secondary)]">{currentUser?.role === 'admin' ? 'مدير النظام' : 'موظف'}</div>
                    </div>
                    <button onClick={openProfile} className="w-full px-4 py-2.5 text-sm text-right hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors flex items-center gap-2">
                      <User size={15} /> الملف الشخصي
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      <Modal open={profileOpen} onClose={() => setProfileOpen(false)} title="الملف الشخصي">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold mb-1.5">الاسم الكامل</label>
            <input
              className="w-full px-4 py-2.5 border border-[var(--color-border)] rounded-xl bg-[var(--color-bg)] text-[var(--color-text)] outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              value={profileForm.name}
              onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
              placeholder="الاسم"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1.5">اسم المستخدم</label>
            <input
              className="w-full px-4 py-2.5 border border-[var(--color-border)] rounded-xl bg-[var(--color-bg)] text-[var(--color-text)] outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              value={profileForm.username}
              onChange={(e) => setProfileForm({ ...profileForm, username: e.target.value })}
              placeholder="اسم المستخدم"
            />
          </div>
          <hr className="border-[var(--color-border)]" />
          <p className="text-sm text-[var(--color-text-secondary)]">تغيير كلمة المرور (اختياري)</p>
          <div>
            <label className="block text-sm font-semibold mb-1.5">كلمة المرور الحالية</label>
            <input
              type="password"
              className="w-full px-4 py-2.5 border border-[var(--color-border)] rounded-xl bg-[var(--color-bg)] text-[var(--color-text)] outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              value={profileForm.password}
              onChange={(e) => setProfileForm({ ...profileForm, password: e.target.value })}
              placeholder="أدخل كلمة المرور الحالية"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1.5">كلمة المرور الجديدة</label>
            <div className="relative">
              <input
                type={showNewPass ? 'text' : 'password'}
                className="w-full px-4 py-2.5 pl-10 border border-[var(--color-border)] rounded-xl bg-[var(--color-bg)] text-[var(--color-text)] outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                value={profileForm.newPassword}
                onChange={(e) => setProfileForm({ ...profileForm, newPassword: e.target.value })}
                placeholder="كلمة المرور الجديدة"
              />
              <button
                type="button"
                onClick={() => setShowNewPass(!showNewPass)}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-secondary)] hover:text-[var(--color-text)]"
              >
                {showNewPass ? '🙈' : '👁'}
              </button>
            </div>
          </div>
        </div>
        <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-[var(--color-border)]">
          <Button variant="secondary" onClick={() => setProfileOpen(false)}>إلغاء</Button>
          <Button onClick={saveProfile} icon={<Save size={16} />}>💾 حفظ</Button>
        </div>
      </Modal>
    </>
  );
}
