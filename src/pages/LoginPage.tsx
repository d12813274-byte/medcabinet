import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Activity, Mail, Lock, Shield } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import PasswordInput from '../components/ui/PasswordInput';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { signIn } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const { error } = await signIn(email, password);
    setLoading(false);
    if (error) {
      toast('Неверный email или пароль', 'error');
    } else {
      navigate('/dashboard');
    }
  }

  return (
    <div className="min-h-screen bg-[#0a0f1e] flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-[#00d4aa]/15 border border-[#00d4aa]/20 flex items-center justify-center mb-4">
            <Activity size={32} className="text-[#00d4aa]" />
          </div>
          <h1 className="text-2xl font-bold text-white">МедКабинет Pro</h1>
          <p className="text-white/40 text-sm mt-1">Вход в систему</p>
        </div>

        <div className="bg-white/4 border border-white/8 rounded-2xl p-8">
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-sm text-white/60 font-medium">Email</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30" />
                <input
                  type="email"
                  placeholder="email@example.com"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-[#00d4aa]/60 transition-all"
                  required
                />
              </div>
            </div>

            <PasswordInput
              label="Пароль"
              placeholder="••••••••"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
            />

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#00d4aa] hover:bg-[#00b894] text-[#0a0f1e] font-bold py-3 rounded-xl transition-all mt-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Вход...' : 'Войти'}
            </button>
          </form>

          <div className="mt-6 flex flex-col gap-3 text-center">
            <p className="text-white/40 text-sm">
              Нет аккаунта?{' '}
              <Link to="/register" className="text-[#00d4aa] hover:underline font-medium">
                Зарегистрироваться
              </Link>
            </p>
            <div className="border-t border-white/5 pt-4">
              <Link
                to="/admin-login"
                className="inline-flex items-center gap-2 text-sm text-white/30 hover:text-white/60 transition-colors"
              >
                <Shield size={14} />
                Вход для администратора
              </Link>
            </div>
          </div>
        </div>

        <p className="text-center text-white/20 text-xs mt-6">
          Тест: doctor@med.kg / doctor123 | patient@med.kg / patient123
        </p>
      </div>
    </div>
  );
}
