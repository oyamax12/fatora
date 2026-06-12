import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { ls } from '../hooks/useLocalStorage';
import { seedData } from '../utils/seedData';

const AppContext = createContext(null);

function initData() {
  if (!localStorage.getItem('sms_initialized')) {
    ls.set('users', seedData.users);
    ls.setObj('settings', seedData.settings);
    ls.set('products', seedData.products);
    ls.set('customers', seedData.customers);
    ls.set('invoices', []);
    ls.set('expenses', []);
    localStorage.setItem('sms_initialized', '1');
  }
}

export function AppProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem('sms_darkMode') === 'true';
  });

  const applyDarkMode = useCallback((isDark) => {
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, []);

  useEffect(() => {
    initData();
    const sess = sessionStorage.getItem('sms_session');
    if (sess) {
      try {
        setCurrentUser(JSON.parse(sess));
      } catch {
        sessionStorage.removeItem('sms_session');
      }
    }
  }, []);

  useEffect(() => {
    applyDarkMode(darkMode);
    localStorage.setItem('sms_darkMode', String(darkMode));
  }, [darkMode, applyDarkMode]);

  const login = useCallback((username, password) => {
    const users = ls.get('users', []);
    const user = users.find((u) => u.username === username && u.password === password);
    if (user) {
      setCurrentUser(user);
      sessionStorage.setItem('sms_session', JSON.stringify(user));
      return true;
    }
    return false;
  }, []);

  const logout = useCallback(() => {
    setCurrentUser(null);
    sessionStorage.removeItem('sms_session');
  }, []);

  const getSettings = useCallback(() => ls.getObj('settings', seedData.settings), []);
  const saveSettings = useCallback((s) => ls.setObj('settings', s), []);

  const getProducts = useCallback(() => ls.get('products', []), []);
  const setProducts = useCallback((p) => ls.set('products', p), []);

  const getCustomers = useCallback(() => ls.get('customers', []), []);
  const setCustomers = useCallback((c) => ls.set('customers', c), []);

  const getInvoices = useCallback(() => ls.get('invoices', []), []);
  const setInvoices = useCallback((i) => ls.set('invoices', i), []);

  const getExpenses = useCallback(() => ls.get('expenses', []), []);
  const setExpenses = useCallback((e) => ls.set('expenses', e), []);

  const getUsers = useCallback(() => ls.get('users', []), []);
  const setUsers = useCallback((u) => ls.set('users', u), []);

  return (
    <AppContext.Provider
      value={{
        currentUser,
        login,
        logout,
        sidebarOpen,
        setSidebarOpen,
        darkMode,
        setDarkMode,
        getSettings,
        saveSettings,
        getProducts,
        setProducts,
        getCustomers,
        setCustomers,
        getInvoices,
        setInvoices,
        getExpenses,
        setExpenses,
        getUsers,
        setUsers,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
