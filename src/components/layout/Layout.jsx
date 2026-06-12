import { useApp } from '../../contexts/AppContext';
import Header from './Header';
import Sidebar from './Sidebar';
import MobileBottomNav from './MobileBottomNav';

const titles = {
  dashboard: 'لوحة التحكم',
  products: 'إدارة المنتجات',
  customers: 'إدارة العملاء',
  invoices: 'الفواتير',
  sales: 'إدارة المبيعات',
  expenses: 'المصاريف',
  reports: 'التقارير',
  users: 'المستخدمون',
  settings: 'الإعدادات',
};

export default function Layout({ currentPage, onNavigate, onLogout, children }) {
  const { setSidebarOpen } = useApp();

  return (
    <div className="min-h-screen bg-bg">
      <Sidebar
        currentPage={currentPage}
        onNavigate={onNavigate}
        onLogout={onLogout}
      />

      <div className="lg:mr-[260px] transition-all duration-300 pb-16 lg:pb-0">
        <Header
          title={titles[currentPage] || 'لوحة التحكم'}
          onMenuToggle={() => setSidebarOpen(true)}
        />

        <main className="p-4 lg:p-6">
          {children}
        </main>
      </div>

      <MobileBottomNav currentPage={currentPage} onNavigate={onNavigate} />
    </div>
  );
}
