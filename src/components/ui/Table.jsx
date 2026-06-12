export default function Table({ children, className = '' }) {
  return (
    <div className="overflow-x-auto">
      <table className={`w-full text-right ${className}`}>{children}</table>
    </div>
  );
}

export function THead({ children }) {
  return (
    <thead>
      <tr className="bg-gray-50 border-b-2 border-border">{children}</tr>
    </thead>
  );
}

export function Th({ children, className = '' }) {
  return (
    <th className={`px-4 py-3.5 text-xs font-bold text-text-secondary whitespace-nowrap ${className}`}>
      {children}
    </th>
  );
}

export function TBody({ children }) {
  return <tbody>{children}</tbody>;
}

export function Tr({ children, className = '' }) {
  return (
    <tr className={`border-b border-border hover:bg-gray-50/50 transition-colors ${className}`}>
      {children}
    </tr>
  );
}

export function Td({ children, className = '' }) {
  return <td className={`px-4 py-3 text-sm ${className}`}>{children}</td>;
}
