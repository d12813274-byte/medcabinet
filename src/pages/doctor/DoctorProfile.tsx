import { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { useCurrency } from '../../contexts/CurrencyContext';
import { useToast } from '../../contexts/ToastContext';
import { SPECIALTIES } from '../../types';
import PasswordInput from '../../components/ui/PasswordInput';
import Avatar from '../../components/ui/Avatar';
import DoctorLayout from './DoctorLayout';

export default function DoctorProfile() {
  const { profile, refreshProfile } = useAuth();
  const { format } = useCurrency();
  const { toast } = useToast();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [position, setPosition] = useState('');
  const [price, setPrice] = useState(2000);
  const [bio, setBio] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [doctorId, setDoctorId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!profile) return;
    setName(profile.name);
    setPhone(profile.phone);
    supabase.from('doctors').select('*').eq('user_id', profile.id).maybeSingle().then(({ data }) => {
      if (data) {
        setDoctorId(data.id);
        setSpecialty(data.specialty);
        setPosition(data.position);
        setPrice(data.price);
        setBio(data.bio ?? '');
      }
    });
  }, [profile]);

  async function save() {
    if (!profile || !doctorId) return;
    setSaving(true);
    await Promise.all([
      supabase.from('profiles').update({ name, phone }).eq('id', profile.id),
      supabase.from('doctors').update({ specialty, position, price, bio }).eq('id', doctorId),
    ]);
    if (newPassword.length >= 6) {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) toast('Ошибка смены пароля: ' + error.message, 'error');
      else setNewPassword('');
    }
    await refreshProfile();
    setSaving(false);
    toast('Профиль обновлён', 'success');
  }

  return (
    <DoctorLayout>
      <div className="p-6 md:p-8 max-w-2xl">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-white">Мой профиль</h1>
          <p className="text-white/40 text-sm mt-1">Управление аккаунтом и данными</p>
        </div>

        {/* Avatar section */}
        <div className="bg-white/4 border border-white/8 rounded-2xl p-6 mb-5 flex items-center gap-5">
          <Avatar src={profile?.avatar_url} name={name} size={64} />
          <div>
            <div className="font-semibold text-white">{name || 'Врач'}</div>
            <div className="text-[#00d4aa] text-sm">{specialty}</div>
            <div className="text-white/40 text-sm">{format(price)} / консультация</div>
          </div>
        </div>

        <div className="bg-white/4 border border-white/8 rounded-2xl p-6 flex flex-col gap-4 mb-5">
          <h3 className="font-semibold text-white text-sm">Личные данные</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs text-white/50">Имя и фамилия</label>
              <input value={name} onChange={e => setName(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#00d4aa]/60 transition-all text-sm" />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs text-white/50">Телефон</label>
              <input value={phone} onChange={e => setPhone(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#00d4aa]/60 transition-all text-sm" />
            </div>
          </div>
          <PasswordInput label="Новый пароль (если меняете)" placeholder="Минимум 6 символов" value={newPassword} onChange={e => setNewPassword(e.target.value)} />
        </div>

        <div className="bg-white/4 border border-white/8 rounded-2xl p-6 flex flex-col gap-4 mb-5">
          <h3 className="font-semibold text-white text-sm">Профессиональные данные</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs text-white/50">Специальность</label>
              <select value={specialty} onChange={e => setSpecialty(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#00d4aa]/60 transition-all text-sm">
                {SPECIALTIES.map(s => <option key={s.label} value={s.label} className="bg-[#0e1528]">{s.label}</option>)}
              </select>
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs text-white/50">Должность</label>
              <input value={position} onChange={e => setPosition(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#00d4aa]/60 transition-all text-sm" />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs text-white/50">Цена консультации (сом)</label>
              <input type="number" value={price} onChange={e => setPrice(Number(e.target.value))}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#00d4aa]/60 transition-all text-sm" />
            </div>
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs text-white/50">О себе (bio)</label>
            <textarea value={bio} onChange={e => setBio(e.target.value)} rows={3}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#00d4aa]/60 transition-all text-sm resize-none placeholder-white/25"
              placeholder="Опыт, образование, специализация..." />
          </div>
        </div>

        <button
          onClick={save}
          disabled={saving}
          className="flex items-center gap-2 bg-[#00d4aa] hover:bg-[#00b894] text-[#0a0f1e] font-bold px-6 py-3 rounded-xl transition-all disabled:opacity-50"
        >
          <Save size={16} />
          {saving ? 'Сохранение...' : 'Сохранить изменения'}
        </button>
      </div>
    </DoctorLayout>
  );
}
