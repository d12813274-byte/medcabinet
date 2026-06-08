import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Activity, Mail, User, Phone } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import PasswordInput from '../components/ui/PasswordInput';

export default function RegisterPage() {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { signUp } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (password.length < 6) {
      toast('Пароль должен быть не менее 6 символов', 'error');
      return;
    }
    setLoading(true);
    const { error } = await signUp(email, password, name, phone);
    setLoading(false);
    if (error) {
      toast(error, 'error');
    } else {
      toast('Аккаунт создан! Войдите в систему.', 'success');
      navigate('/login');
    }
  }

  return (
    <div className="min-h-screen bg-[#0a0f1e] flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-md">
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-[#00d4aa]/15 border border-[#00d4aa]/20 flex items-center justify-center mb-4">
            <Activity size={32} className="text-[#00d4aa]" />
          </div>
          <h1 className="text-2xl font-bold text-white">Регистрация</h1>
          <p className="text-white/40 text-sm mt-1">Создайте аккаунт пациента</p>
        </div>

        <div className="bg-white/4 border border-white/8 rounded-2xl p-8">
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-sm text-white/60 font-medium">Имя и фамилия</label>
              <div className="relative">
                <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30" />
                <input
                  type="text"
                  placeholder="Алия Бекова"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-[#00d4aa]/60 transition-all"
                  required
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-sm text-white/60 font-medium">Телефон</label>
              <div className="relative">
                <Phone size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30" />
                <input
                  type="tel"
                  placeholder="+996 700 000 000"
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-[#00d4aa]/60 transition-all"
                />
              </div>
            </div>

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
              placeholder="Минимум 6 символов"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
            />

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#00d4aa] hover:bg-[#00b894] text-[#0a0f1e] font-bold py-3 rounded-xl transition-all mt-2 disabled:opacity-50"
            >
              {loading ? 'Создание...' : 'Создать аккаунт'}
            </button>
          </form>

          <p className="text-center text-white/40 text-sm mt-6">
            Уже есть аккаунт?{' '}
            <Link to="/login" className="text-[#00d4aa] hover:underline font-medium">
              Войти
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
