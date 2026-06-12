import { LayoutDashboard, Package, FileText, DollarSign, Receipt } from 'lucide-react';

const items = [
  { icon: LayoutDashboard, label: 'الرئيسية', page: 'dashboard' },
  { icon: Package, label: 'المنتجات', page: 'products' },
  { icon: FileText, label: 'الفواتير', page: 'invoices' },
  { icon: DollarSign, label: 'المبيعات', page: 'sales' },
  { icon: Receipt, label: 'المصاريف', page: 'expenses' },
];

export default function MobileBottomNav({ currentPage, onNavigate }) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-30 bg-card border-t border-border lg:hidden safe-area-bottom shadow-[0_-2px_10px_rgba(0,0,0,0.06)]">
      <div className="flex items-center justify-around h-14">
        {items.map((item) => {
          const Icon = item.icon;
          const active = currentPage === item.page;
          return (
            <button
              key={item.page}
              onClick={() => onNavigate(item.page)}
              className={`flex flex-col items-center justify-center gap-0.5 px-3 py-1 rounded-xl transition-colors ${
                active ? 'text-primary' : 'text-text-secondary'
              }`}
            >
              <Icon size={18} />
              <span className="text-[10px] font-semibold">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
