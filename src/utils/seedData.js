export const seedData = {
  users: [
    { id: 1, name: 'محمد المدير', username: 'admin', password: 'admin123', role: 'admin' },
    { id: 2, name: 'أحمد الموظف', username: 'emp', password: 'emp123', role: 'employee' },
  ],
  settings: {
    company: 'شركة النور للتجارة',
    address: 'الرياض، المملكة العربية السعودية',
    phone: '+966 50 000 0000',
    email: 'info@alnoor.com',
    tax: 20,
    stockAlert: 5,
  },
  products: [
    { id: 1, name: 'لابتوب Dell', category: 'إلكترونيات', unit: 'قطعة', cost: 2500, price: 3200, qty: 15, minQty: 3, img: '', notes: '' },
    { id: 2, name: 'ماوس لاسلكي', category: 'إلكترونيات', unit: 'قطعة', cost: 50, price: 85, qty: 40, minQty: 10, img: '', notes: '' },
    { id: 3, name: 'كيبورد عربي', category: 'إلكترونيات', unit: 'قطعة', cost: 80, price: 130, qty: 25, minQty: 5, img: '', notes: '' },
    { id: 4, name: 'شاشة 24 بوصة', category: 'إلكترونيات', unit: 'قطعة', cost: 800, price: 1100, qty: 3, minQty: 5, img: '', notes: '' },
    { id: 5, name: 'طابعة ليزر', category: 'إلكترونيات', unit: 'قطعة', cost: 600, price: 900, qty: 8, minQty: 3, img: '', notes: '' },
    { id: 6, name: 'ورق A4', category: 'قرطاسية', unit: 'رزمة', cost: 20, price: 35, qty: 200, minQty: 50, img: '', notes: '' },
  ],
  customers: [
    { id: 1, name: 'شركة الأمل', phone: '0501234567', email: 'amal@co.sa', address: 'الرياض', notes: '' },
    { id: 2, name: 'مؤسسة الوفاء', phone: '0559876543', email: '', address: 'جدة', notes: '' },
    { id: 3, name: 'أحمد محمد', phone: '0543210987', email: 'ahmed@mail.com', address: 'الدمام', notes: '' },
  ],
  invoices: [],
  expenses: [],
};
