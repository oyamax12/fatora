import { useState } from 'react';
import {
  LayoutDashboard, Package, Users, FileText, DollarSign, TrendingUp,
  Receipt, Settings, LogOut, ChevronDown, Store, X,
} from 'lucide-react';
import { useApp } from '../../contexts/AppContext';

const menu = [
  { section: 'الرئيسية', items: [{ icon: LayoutDashboard, label: 'لوحة التحكم', page: 'dashboard' }] },
  {
    section: 'إدارة',
    items: [
      { icon: Package, label: 'المنتجات', page: 'products' },
      { icon: Users, label: 'العملاء', page: 'customers' },
      { icon: FileText, label: 'الفواتير', page: 'invoices' },
      { icon: DollarSign, label: 'المبيعات', page: 'sales' },
      { icon: Receipt, label: 'المصاريف', page: 'expenses' },
    ],
  },
  {
    section: 'تحليلات',
    items: [{ icon: TrendingUp, label: 'التقارير', page: 'reports' }],
  },
  {
    section: 'النظام',
    items: [
      { icon: Users, label: 'المستخدمون', page: 'users', adminOnly: true },
      { icon: Settings, label: 'الإعدادات', page: 'settings' },
    ],
  },
];

export default function Sidebar({ currentPage, onNavigate, onLogout }) {
  const { currentUser, sidebarOpen, setSidebarOpen } = useApp();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <>
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-[35] lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`fixed top-0 right-0 bottom-0 z-40 flex flex-col bg-sidebar text-white transition-all duration-300 ${
          collapsed ? 'w-[72px]' : 'w-[260px]'
        } ${sidebarOpen ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'}`}
      >
        <div className="flex items-center gap-3 px-5 py-5 border-b border-white/10">
          <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-lg font-bold shrink-0">
            ف
          </div>
          {!collapsed && (
            <div>
              <div className="font-bold text-sm leading-tight">فاتورة</div>
              <div className="text-xs text-white/40">نظام إدارة متكامل</div>
            </div>
          )}
          <button
            onClick={() => setSidebarOpen(false)}
            className="mr-auto lg:hidden w-8 h-8 flex items-center justify-center rounded-lg hover:bg-white/10"
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex items-center gap-3 px-5 py-3.5 border-b border-white/10">
          <div className="w-9 h-9 rounded-full bg-primary flex items-center justify-center text-sm font-bold shrink-0">
            {currentUser?.name?.[0] || 'م'}
          </div>
          {!collapsed && (
            <div>
              <div className="text-sm font-semibold">{currentUser?.name}</div>
              <div className="text-xs text-white/40">
                {currentUser?.role === 'admin' ? 'مدير النظام' : 'موظف مبيعات'}
              </div>
            </div>
          )}
        </div>

        <nav className="flex-1 overflow-y-auto py-3 px-3 space-y-1">
          {menu.map((group) => (
            <div key={group.section}>
              {!collapsed && (
                <div className="px-3 py-2 text-[10px] font-bold text-white/25 tracking-wider uppercase">
                  {group.section}
                </div>
              )}
              {group.items
                .filter((item) => !item.adminOnly || currentUser?.role === 'admin')
                .map((item) => {
                  const Icon = item.icon;
                  const active = currentPage === item.page;
                  return (
                    <button
                      key={item.page}
                      onClick={() => {
                        onNavigate(item.page);
                        setSidebarOpen(false);
                      }}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${
                        active
                          ? 'bg-primary text-white shadow-sm'
                          : 'text-white/60 hover:text-white hover:bg-white/5'
                      }`}
                    >
                      <Icon size={18} className="shrink-0" />
                      {!collapsed && <span>{item.label}</span>}
                    </button>
                  );
                })}
            </div>
          ))}
        </nav>

        <div className="p-3 border-t border-white/10">
          <button
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-white/40 hover:text-white hover:bg-white/5 transition-all"
          >
            <LogOut size={18} />
            {!collapsed && <span>تسجيل الخروج</span>}
          </button>
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="hidden lg:flex w-full items-center justify-center gap-2 px-3 py-1.5 mt-1 rounded-xl text-xs text-white/30 hover:text-white/60 transition-all"
          >
            <ChevronDown size={14} className={`transition-transform ${collapsed ? 'rotate-180' : ''}`} />
            {!collapsed && 'طي القائمة'}
          </button>
        </div>
      </aside>
    </>
  );
}
