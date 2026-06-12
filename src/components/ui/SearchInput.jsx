import { Search } from 'lucide-react';

export default function SearchInput({ value, onChange, placeholder = 'بحث...' }) {
  return (
    <div className="relative flex-1 min-w-[180px]">
      <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary pointer-events-none" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full pr-4 pl-10 py-2.5 border border-border rounded-xl bg-card text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
      />
    </div>
  );
}
