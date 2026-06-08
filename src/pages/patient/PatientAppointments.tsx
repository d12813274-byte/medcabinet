import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { useCurrency } from '../../contexts/CurrencyContext';
import { useToast } from '../../contexts/ToastContext';
import { Appointment, AppointmentStatus } from '../../types';
import StatusBadge from '../../components/ui/StatusBadge';
import Avatar from '../../components/ui/Avatar';
import PatientLayout from './PatientLayout';

export default function PatientAppointments() {
  const { profile } = useAuth();
  const { format } = useCurrency();
  const { toast } = useToast();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [filter, setFilter] = useState<AppointmentStatus | 'all'>('all');
  const [loading, setLoading] = useState(true);

  async function load() {
    if (!profile) return;
    setLoading(true);
    let q = supabase.from('appointments').select(`
      *,
      doctor:doctors(specialty, position, price, profile:profiles(name, avatar_url))
    `).eq('patient_id', profile.id).order('date', { ascending: false }).order('time', { ascending: false });

    if (filter !== 'all') q = q.eq('status', filter);
    const { data } = await q;
    setAppointments((data ?? []) as Appointment[]);
    setLoading(false);
  }

  useEffect(() => { load(); }, [profile, filter]);

  async function cancel(id: string) {
    await supabase.from('appointments').update({ status: 'cancelled' }).eq('id', id);
    toast('Запись отменена', 'success');
    load();
  }

  const statuses: Array<AppointmentStatus | 'all'> = ['all', 'pending', 'confirmed', 'completed', 'cancelled'];
  const statusLabels: Record<string, string> = { all: 'Все', pending: 'Ожидает', confirmed: 'Подтверждено', completed: 'Завершён', cancelled: 'Отменён' };

  return (
    <PatientLayout>
      <div className="p-6 md:p-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-white">Мои записи</h1>
          <p className="text-white/40 text-sm mt-1">История ваших приёмов</p>
        </div>

        {/* Filters */}
        <div className="flex gap-2 mb-6 flex-wrap">
          {statuses.map(s => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${filter === s ? 'bg-[#00d4aa]/15 text-[#00d4aa] border border-[#00d4aa]/20' : 'bg-white/4 text-white/50 hover:text-white border border-white/8'}`}
            >
              {statusLabels[s]}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="text-white/40 text-center py-16">Загрузка...</div>
        ) : (
          <div className="flex flex-col gap-3">
            {appointments.length === 0 && (
              <div className="text-center py-16 text-white/30">Записей нет</div>
            )}
            {appointments.map(a => (
              <div key={a.id} className="bg-white/4 border border-white/8 rounded-2xl p-5">
                <div className="flex items-start gap-4">
                  <Avatar
                    src={(a.doctor as any)?.profile?.avatar_url}
                    name={(a.doctor as any)?.profile?.name ?? '?'}
                    size={48}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center flex-wrap gap-2 mb-1">
                      <span className="font-semibold text-white">{(a.doctor as any)?.profile?.name ?? '—'}</span>
                      <StatusBadge status={a.status} />
                    </div>
                    <div className="text-[#00d4aa] text-sm">{(a.doctor as any)?.specialty}</div>
                    <div className="text-white/40 text-xs mt-1">{a.date} в {a.time}</div>
                    {a.notes && (
                      <div className="mt-2 text-sm text-white/50 bg-white/4 rounded-lg px-3 py-2 italic">"{a.notes}"</div>
                    )}
                  </div>
                  <div className="flex flex-col items-end gap-2 shrink-0">
                    <div className="text-white font-semibold text-sm">{format(a.price)}</div>
                    {(a.status === 'pending' || a.status === 'confirmed') && (
                      <button
                        onClick={() => cancel(a.id)}
                        className="text-xs text-red-400/60 hover:text-red-400 flex items-center gap-1 transition-colors"
                      >
                        <X size={12} /> Отменить
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </PatientLayout>
  );
}
