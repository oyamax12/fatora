const colors = {
  success: 'bg-success-light text-success',
  warning: 'bg-warning-light text-warning',
  danger: 'bg-danger-light text-danger',
  blue: 'bg-primary-light text-primary',
  purple: 'bg-purple-light text-purple',
  gray: 'bg-gray-100 text-text-secondary',
};

export default function Badge({ variant = 'gray', children, className = '' }) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${colors[variant] || colors.gray} ${className}`}
    >
      {children}
    </span>
  );
}
