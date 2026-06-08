import { useEffect, useState } from 'react';
import { Plus, Trash2, CreditCard as Edit2, Check, X } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { Doctor, Profile, SPECIALTIES } from '../../types';
import { useCurrency } from '../../contexts/CurrencyContext';
import { useToast } from '../../contexts/ToastContext';
import Avatar from '../../components/ui/Avatar';
import AdminLayout from './AdminLayout';

interface DoctorRow extends Doctor {
  profile: Profile;
}

export default function AdminDoctors() {
  const [doctors, setDoctors] = useState<DoctorRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editData, setEditData] = useState<{ specialty: string; position: string; price: number }>({ specialty: '', position: '', price: 0 });
  const [showAdd, setShowAdd] = useState(false);
  const [newDoc, setNewDoc] = useState({ email: '', name: '', phone: '', specialty: SPECIALTIES[0].label, position: '', price: SPECIALTIES[0].price, password: '' });
  const { format } = useCurrency();
  const { toast } = useToast();

  async function load() {
    setLoading(true);
    const { data } = await supabase
      .from('doctors')
      .select('*, profile:profiles(*)')
      .order('created_at', { ascending: false });
    setDoctors((data ?? []) as DoctorRow[]);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  function startEdit(d: DoctorRow) {
    setEditingId(d.id);
    setEditData({ specialty: d.specialty, position: d.position, price: d.price });
  }

  async function saveEdit(id: string) {
    const { error } = await supabase.from('doctors').update(editData).eq('id', id);
    if (error) toast('Ошибка обновления', 'error');
    else { toast('Обновлено', 'success'); load(); }
    setEditingId(null);
  }

  async function deleteDoctor(id: string, userId: string) {
    if (!confirm('Удалить врача? Все данные будут потеряны.')) return;
    await supabase.from('doctors').delete().eq('id', id);
    await supabase.from('profiles').delete().eq('id', userId);
    await supabase.auth.admin.deleteUser(userId).catch(() => {});
    toast('Врач удалён', 'success');
    load();
  }

  async function addDoctor() {
    if (!newDoc.email || !newDoc.name || !newDoc.password) {
      toast('Заполните все поля', 'error');
      return;
    }
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: newDoc.email,
      password: newDoc.password,
      options: { data: { name: newDoc.name, phone: newDoc.phone, role: 'doctor' } },
    });
    if (authError || !authData.user) {
      toast(authError?.message ?? 'Ошибка создания аккаунта', 'error');
      return;
    }
    // Wait for trigger to create profile, then insert doctor record
    await new Promise(r => setTimeout(r, 1000));
    const { error: docError } = await supabase.from('doctors').insert({
      user_id: authData.user.id,
      specialty: newDoc.specialty,
      position: newDoc.position || newDoc.specialty,
      price: newDoc.price,
    });
    if (docError) {
      toast('Профиль создан, но ошибка создания записи врача', 'error');
    } else {
      toast('Врач добавлен!', 'success');
      setShowAdd(false);
      setNewDoc({ email: '', name: '', phone: '', specialty: SPECIALTIES[0].label, position: '', price: SPECIALTIES[0].price, password: '' });
      load();
    }
  }

  return (
    <AdminLayout>
      <div className="p-6 md:p-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-white">Врачи</h1>
            <p className="text-white/40 text-sm mt-1">Управление персоналом</p>
          </div>
          <button
            onClick={() => setShowAdd(true)}
            className="flex items-center gap-2 bg-[#00d4aa] hover:bg-[#00b894] text-[#0a0f1e] font-bold px-4 py-2.5 rounded-xl transition-all text-sm"
          >
            <Plus size={16} />
            Добавить врача
          </button>
        </div>

        {/* Add modal */}
        {showAdd && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-[#0e1528] border border-white/10 rounded-2xl p-6 w-full max-w-md">
              <div className="flex items-center justify-between mb-5">
                <h3 className="font-bold text-white">Новый врач</h3>
                <button onClick={() => setShowAdd(false)} className="text-white/40 hover:text-white"><X size={20} /></button>
              </div>
              <div className="flex flex-col gap-3">
                {([
                  { label: 'Имя', key: 'name', type: 'text', placeholder: 'Иван Иванов' },
                  { label: 'Email', key: 'email', type: 'email', placeholder: 'doctor@med.kg' },
                  { label: 'Телефон', key: 'phone', type: 'tel', placeholder: '+996 700 000 000' },
                  { label: 'Пароль', key: 'password', type: 'password', placeholder: '••••••' },
                  { label: 'Должность', key: 'position', type: 'text', placeholder: 'Врач терапевт' },
                ] as Array<{ label: string; key: keyof typeof newDoc; type: string; placeholder: string }>).map(f => (
                  <div key={f.key}>
                    <label className="text-xs text-white/50 mb-1 block">{f.label}</label>
                    <input
                      type={f.type}
                      placeholder={f.placeholder}
                      value={newDoc[f.key] as string}
                      onChange={e => setNewDoc(prev => ({ ...prev, [f.key]: e.target.value }))}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder-white/25 focus:outline-none focus:border-[#00d4aa]/50 text-sm transition-all"
                    />
                  </div>
                ))}
                <div>
                  <label className="text-xs text-white/50 mb-1 block">Специальность</label>
                  <select
                    value={newDoc.specialty}
                    onChange={e => {
                      const found = SPECIALTIES.find(s => s.label === e.target.value);
                      setNewDoc(prev => ({ ...prev, specialty: e.target.value, price: found?.price ?? prev.price }));
                    }}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-[#00d4aa]/50 text-sm transition-all"
                  >
                    {SPECIALTIES.map(s => <option key={s.label} value={s.label} className="bg-[#0e1528]">{s.label}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-white/50 mb-1 block">Цена (сом)</label>
                  <input
                    type="number"
                    value={newDoc.price}
                    onChange={e => setNewDoc(prev => ({ ...prev, price: Number(e.target.value) }))}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-[#00d4aa]/50 text-sm transition-all"
                  />
                </div>
                <button
                  onClick={addDoctor}
                  className="w-full bg-[#00d4aa] hover:bg-[#00b894] text-[#0a0f1e] font-bold py-3 rounded-xl transition-all mt-2"
                >
                  Создать
                </button>
              </div>
            </div>
          </div>
        )}

        {loading ? (
          <div className="text-white/40 text-center py-16">Загрузка...</div>
        ) : (
          <div className="grid gap-4">
            {doctors.length === 0 && (
              <div className="text-center py-16 text-white/30">Врачей пока нет</div>
            )}
            {doctors.map(d => (
              <div key={d.id} className="bg-white/4 border border-white/8 rounded-2xl p-5">
                <div className="flex items-start gap-4">
                  <Avatar src={d.profile?.avatar_url} name={d.profile?.name} size={52} />
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-white">{d.profile?.name ?? '—'}</div>
                    <div className="text-white/40 text-sm">{d.profile?.email}</div>
                    {editingId === d.id ? (
                      <div className="flex flex-wrap gap-2 mt-3">
                        <select
                          value={editData.specialty}
                          onChange={e => setEditData(p => ({ ...p, specialty: e.target.value }))}
                          className="bg-white/8 border border-white/15 rounded-lg px-3 py-1.5 text-white text-sm focus:outline-none"
                        >
                          {SPECIALTIES.map(s => <option key={s.label} value={s.label} className="bg-[#0e1528]">{s.label}</option>)}
                        </select>
                        <input
                          placeholder="Должность"
                          value={editData.position}
                          onChange={e => setEditData(p => ({ ...p, position: e.target.value }))}
                          className="bg-white/8 border border-white/15 rounded-lg px-3 py-1.5 text-white text-sm focus:outline-none w-36"
                        />
                        <input
                          type="number"
                          value={editData.price}
                          onChange={e => setEditData(p => ({ ...p, price: Number(e.target.value) }))}
                          className="bg-white/8 border border-white/15 rounded-lg px-3 py-1.5 text-white text-sm focus:outline-none w-28"
                        />
                      </div>
                    ) : (
                      <div className="flex flex-wrap items-center gap-2 mt-2">
                        <span className="text-xs bg-[#00d4aa]/10 text-[#00d4aa] border border-[#00d4aa]/20 px-2.5 py-1 rounded-full">{d.specialty}</span>
                        <span className="text-xs text-white/50">{d.position}</span>
                        <span className="text-xs font-semibold text-white ml-auto">{format(d.price)}</span>
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {editingId === d.id ? (
                      <>
                        <button onClick={() => saveEdit(d.id)} className="w-8 h-8 rounded-lg bg-[#00d4aa]/15 text-[#00d4aa] hover:bg-[#00d4aa]/25 flex items-center justify-center transition-all"><Check size={15} /></button>
                        <button onClick={() => setEditingId(null)} className="w-8 h-8 rounded-lg bg-white/5 text-white/40 hover:text-white flex items-center justify-center transition-all"><X size={15} /></button>
                      </>
                    ) : (
                      <>
                        <button onClick={() => startEdit(d)} className="w-8 h-8 rounded-lg bg-white/5 text-white/40 hover:text-white flex items-center justify-center transition-all"><Edit2 size={15} /></button>
                        <button onClick={() => deleteDoctor(d.id, d.user_id)} className="w-8 h-8 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 flex items-center justify-center transition-all"><Trash2 size={15} /></button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
