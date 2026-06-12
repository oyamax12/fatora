import { useState } from 'react';
import { Eye, EyeOff, LogIn } from 'lucide-react';
import { useApp } from '../contexts/AppContext';

export default function LoginPage() {
  const { login } = useApp();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    setTimeout(() => {
      const success = login(username.trim(), password.trim());
      if (!success) {
        setError('بيانات الدخول غير صحيحة');
        setLoading(false);
      }
    }, 400);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#0F172A] via-[#1a3a5c] to-[#2563EB] p-4">
      <div className="w-full max-w-md bg-card rounded-3xl p-8 lg:p-10 shadow-2xl animate-in">
        <div className="text-center mb-8">
          <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-primary/10 flex items-center justify-center">
            <span className="text-3xl">🏪</span>
          </div>
          <h1 className="text-2xl font-extrabold text-text">نظام إدارة المبيعات</h1>
          <p className="text-text-secondary text-sm mt-1">سجّل دخولك للمتابعة</p>
        </div>

        {error && (
          <div className="bg-danger-light text-danger px-4 py-3 rounded-xl text-sm font-semibold mb-5 text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-text mb-1.5">اسم المستخدم</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="أدخل اسم المستخدم"
              className="w-full px-4 py-3 border border-border rounded-xl bg-card text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
              autoFocus
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-text mb-1.5">كلمة المرور</label>
            <div className="relative">
              <input
                type={showPass ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="أدخل كلمة المرور"
                className="w-full px-4 py-3 pl-10 border border-border rounded-xl bg-card text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPass(!showPass)}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary hover:text-text"
              >
                {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-primary text-white font-bold rounded-xl hover:bg-primary-hover transition-all disabled:opacity-70 flex items-center justify-center gap-2 shadow-sm"
          >
            {loading ? (
              <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                <LogIn size={18} />
                تسجيل الدخول
              </>
            )}
          </button>
        </form>

        <div className="mt-6 p-3 bg-gray-50 rounded-xl text-xs text-text-secondary text-center leading-relaxed">
          <strong className="text-text">بيانات تجريبية:</strong><br />
          مدير: admin / admin123 &nbsp;|&nbsp; موظف: emp / emp123
        </div>
      </div>
    </div>
  );
}
