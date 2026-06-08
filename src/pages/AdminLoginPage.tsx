import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Shield, Mail, ArrowLeft } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import PasswordInput from '../components/ui/PasswordInput';

export default function AdminLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { adminLogin } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      const ok = adminLogin(email, password);
      setLoading(false);
      if (ok) {
        navigate('/admin');
      } else {
        toast('Неверные данные администратора', 'error');
      }
    }, 600);
  }

  return (
    <div className="min-h-screen bg-[#05080f] flex items-center justify-center px-4">
      {/* Background grid */}
      <div className="absolute inset-0 opacity-5"
        style={{ backgroundImage: 'linear-gradient(rgba(0,212,170,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(0,212,170,0.3) 1px, transparent 1px)', backgroundSize: '40px 40px' }} />

      <div className="w-full max-w-sm relative z-10">
        <Link to="/login" className="flex items-center gap-2 text-white/30 hover:text-white/60 text-sm mb-8 transition-colors">
          <ArrowLeft size={14} />
          Вернуться ко входу
        </Link>

        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-full bg-[#00d4aa]/10 border-2 border-[#00d4aa]/30 flex items-center justify-center mx-auto mb-4">
            <Shield size={28} className="text-[#00d4aa]" />
          </div>
          <h1 className="text-xl font-bold text-white tracking-tight">Панель администратора</h1>
          <p className="text-white/30 text-sm mt-1">Ограниченный доступ</p>
        </div>

        {/* Warning banner */}
        <div className="bg-red-500/8 border border-red-500/20 rounded-xl px-4 py-3 mb-6 flex items-start gap-2">
          <div className="w-1.5 h-1.5 rounded-full bg-red-400 mt-1.5 shrink-0" />
          <p className="text-red-400/80 text-xs leading-relaxed">
            Доступ только для авторизованных администраторов. Все попытки входа фиксируются.
          </p>
        </div>

        <div className="bg-[#0a0f1e]/80 border border-white/8 rounded-2xl p-7 backdrop-blur-sm">
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs text-white/50 font-semibold uppercase tracking-wider">Логин</label>
              <div className="relative">
                <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/25" />
                <input
                  type="email"
                  placeholder="admin@med.kg"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="w-full bg-white/4 border border-white/8 rounded-xl pl-10 pr-4 py-3 text-white placeholder-white/20 focus:outline-none focus:border-[#00d4aa]/50 transition-all text-sm"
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
              className="w-full bg-[#00d4aa]/15 hover:bg-[#00d4aa]/25 border border-[#00d4aa]/30 hover:border-[#00d4aa]/50 text-[#00d4aa] font-bold py-3 rounded-xl transition-all mt-1 disabled:opacity-40 text-sm tracking-wide"
            >
              {loading ? 'Проверка...' : 'Войти как администратор'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
