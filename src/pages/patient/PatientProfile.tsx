import { useEffect, useState } from 'react';
import { Save, Camera } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import PasswordInput from '../../components/ui/PasswordInput';
import Avatar from '../../components/ui/Avatar';
import PatientLayout from './PatientLayout';

export default function PatientProfile() {
  const { profile, refreshProfile } = useAuth();
  const { toast } = useToast();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!profile) return;
    setName(profile.name);
    setPhone(profile.phone);
    setAvatarUrl(profile.avatar_url);
  }, [profile]);

  async function save() {
    if (!profile) return;
    setSaving(true);
    await supabase.from('profiles').update({ name, phone, avatar_url: avatarUrl }).eq('id', profile.id);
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
    <PatientLayout>
      <div className="p-6 md:p-8 max-w-2xl">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-white">Мой профиль</h1>
          <p className="text-white/40 text-sm mt-1">Управление аккаунтом</p>
        </div>

        {/* Avatar */}
        <div className="bg-white/4 border border-white/8 rounded-2xl p-6 mb-5">
          <div className="flex items-center gap-5">
            <Avatar src={avatarUrl} name={name} size={72} />
            <div className="flex-1">
              <div className="font-semibold text-white text-lg">{name || 'Пациент'}</div>
              <div className="text-white/40 text-sm">{profile?.email}</div>
              <div className="mt-3">
                <label className="text-xs text-white/50 mb-1.5 block flex items-center gap-1.5">
                  <Camera size={12} /> URL фото профиля
                </label>
                <input
                  value={avatarUrl}
                  onChange={e => setAvatarUrl(e.target.value)}
                  placeholder="https://example.com/photo.jpg"
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder-white/25 focus:outline-none focus:border-[#00d4aa]/60 transition-all text-sm"
                />
              </div>
            </div>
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
          <PasswordInput
            label="Новый пароль (если меняете)"
            placeholder="Минимум 6 символов"
            value={newPassword}
            onChange={e => setNewPassword(e.target.value)}
          />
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
    </PatientLayout>
  );
}
