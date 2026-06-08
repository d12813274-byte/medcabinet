import { useEffect, useState } from 'react';
import { Calendar, TrendingUp, CheckCircle, Clock } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { useCurrency } from '../../contexts/CurrencyContext';
import { Appointment, AppointmentStatus } from '../../types';
import StatusBadge from '../../components/ui/StatusBadge';
import Avatar from '../../components/ui/Avatar';
import DoctorLayout from './DoctorLayout';

export default function DoctorDashboard() {
  const { profile } = useAuth();
  const { format } = useCurrency();
  const [doctorId, setDoctorId] = useState<string | null>(null);
  const [todayApps, setTodayApps] = useState<Appointment[]>([]);
  const [stats, setStats] = useState({ total: 0, completed: 0, revenue: 0 });

  useEffect(() => {
    if (!profile) return;
    async function load() {
      const { data: doc } = await supabase.from('doctors').select('id').eq('user_id', profile!.id).maybeSingle();
      if (!doc) return;
      setDoctorId(doc.id);

      const today = new Date().toISOString().split('T')[0];
      const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0];

      const [todayRes, monthRes] = await Promise.all([
        supabase.from('appointments').select('*, patient:profiles!appointments_patient_id_fkey(*)')
          .eq('doctor_id', doc.id).eq('date', today).order('time'),
        supabase.from('appointments').select('id, price, status')
          .eq('doctor_id', doc.id).gte('date', monthStart),
      ]);

      setTodayApps((todayRes.data ?? []) as Appointment[]);
      const monthData = monthRes.data ?? [];
      const completed = monthData.filter((a: { status: AppointmentStatus }) => a.status === 'completed');
      setStats({
        total: monthData.length,
        completed: completed.length,
        revenue: completed.reduce((s: number, a: { price: number }) => s + a.price, 0),
      });
    }
    load();
  }, [profile]);

  async function markCompleted(id: string) {
    await supabase.from('appointments').update({ status: 'completed' }).eq('id', id);
    setTodayApps(prev => prev.map(a => a.id === id ? { ...a, status: 'completed' } : a));
  }

  return (
    <DoctorLayout>
      <div className="p-6 md:p-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-white">Добрый день, {profile?.name?.split(' ')[0] ?? 'Доктор'}</h1>
          <p className="text-white/40 text-sm mt-1">Ваша сводка на сегодня</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          {[
            { label: 'Записей в месяц', value: stats.total, icon: <Calendar size={20} />, color: '#3b82f6' },
            { label: 'Завершено', value: stats.completed, icon: <CheckCircle size={20} />, color: '#00d4aa' },
            { label: 'Доход (месяц)', value: format(stats.revenue), icon: <TrendingUp size={20} />, color: '#f59e0b' },
          ].map(c => (
            <div key={c.label} className="bg-white/4 border border-white/8 rounded-2xl p-5">
              <div className="flex items-center justify-between mb-2">
                <div className="text-white/30 text-xs">{c.label}</div>
                <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: c.color + '20', color: c.color }}>
                  {c.icon}
                </div>
              </div>
              <div className="text-xl font-bold text-white">{c.value}</div>
            </div>
          ))}
        </div>

        {/* Today's schedule */}
        <div className="bg-white/4 border border-white/8 rounded-2xl overflow-hidden">
          <div className="flex items-center gap-2 px-6 py-4 border-b border-white/5">
            <Clock size={18} className="text-[#00d4aa]" />
            <h2 className="font-semibold text-white">Расписание на сегодня</h2>
            <span className="ml-auto bg-white/8 text-white/50 text-xs px-2 py-1 rounded-full">{todayApps.length}</span>
          </div>
          {todayApps.length === 0 ? (
            <div className="text-center py-10 text-white/30 text-sm">Нет записей на сегодня</div>
          ) : (
            <div className="divide-y divide-white/4">
              {todayApps.map(a => (
                <div key={a.id} className="flex items-center gap-4 px-6 py-4">
                  <div className="text-center w-14 shrink-0">
                    <div className="text-lg font-bold text-white">{a.time}</div>
                  </div>
                  <Avatar src={(a.patient as any)?.avatar_url} name={(a.patient as any)?.name ?? '?'} size={40} />
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-white">{(a.patient as any)?.name ?? '—'}</div>
                    <div className="text-white/40 text-sm">{(a.patient as any)?.phone ?? '—'}</div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <StatusBadge status={a.status} />
                    {a.status !== 'completed' && a.status !== 'cancelled' && (
                      <button
                        onClick={() => markCompleted(a.id)}
                        className="text-xs bg-[#00d4aa]/15 text-[#00d4aa] border border-[#00d4aa]/20 px-3 py-1.5 rounded-lg hover:bg-[#00d4aa]/25 transition-all"
                      >
                        Завершить
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DoctorLayout>
  );
}
