import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, ArrowRight, Clock } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { useCurrency } from '../../contexts/CurrencyContext';
import { Appointment, AppointmentStatus } from '../../types';
import StatusBadge from '../../components/ui/StatusBadge';
import Avatar from '../../components/ui/Avatar';
import PatientLayout from './PatientLayout';

export default function PatientDashboard() {
  const { profile } = useAuth();
  const { format } = useCurrency();
  const [upcoming, setUpcoming] = useState<Appointment[]>([]);
  const [stats, setStats] = useState({ total: 0, upcoming: 0 });

  useEffect(() => {
    if (!profile) return;
    async function load() {
      const today = new Date().toISOString().split('T')[0];
      const { data } = await supabase.from('appointments').select(`
        *,
        doctor:doctors(specialty, position, price, profile:profiles(name, avatar_url))
      `).eq('patient_id', profile!.id).gte('date', today)
        .in('status', ['pending', 'confirmed'])
        .order('date').order('time').limit(5);

      const { count } = await supabase.from('appointments')
        .select('id', { count: 'exact', head: true }).eq('patient_id', profile!.id);

      const upcomingCount = await supabase.from('appointments')
        .select('id', { count: 'exact', head: true })
        .eq('patient_id', profile!.id).gte('date', today)
        .in('status', ['pending', 'confirmed']);

      setUpcoming((data ?? []) as Appointment[]);
      setStats({ total: count ?? 0, upcoming: upcomingCount.count ?? 0 });
    }
    load();
  }, [profile]);

  return (
    <PatientLayout>
      <div className="p-6 md:p-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-white">Привет, {profile?.name?.split(' ')[0] ?? 'Пациент'}!</h1>
          <p className="text-white/40 text-sm mt-1">Ваши предстоящие приёмы</p>
        </div>

        {/* Quick stats */}
        <div className="grid grid-cols-2 gap-4 mb-8">
          <div className="bg-white/4 border border-white/8 rounded-2xl p-5">
            <div className="text-white/40 text-sm mb-1">Всего записей</div>
            <div className="text-3xl font-bold text-white">{stats.total}</div>
          </div>
          <div className="bg-white/4 border border-white/8 rounded-2xl p-5">
            <div className="text-white/40 text-sm mb-1">Предстоит</div>
            <div className="text-3xl font-bold text-[#00d4aa]">{stats.upcoming}</div>
          </div>
        </div>

        {/* CTA */}
        <Link
          to="/patient/doctors"
          className="flex items-center justify-between bg-gradient-to-r from-[#00d4aa]/15 to-[#00d4aa]/5 border border-[#00d4aa]/20 rounded-2xl p-5 mb-8 hover:from-[#00d4aa]/20 hover:to-[#00d4aa]/10 transition-all group"
        >
          <div>
            <div className="font-semibold text-white">Записаться к врачу</div>
            <div className="text-white/40 text-sm mt-0.5">Выберите специалиста и удобное время</div>
          </div>
          <ArrowRight size={20} className="text-[#00d4aa] group-hover:translate-x-1 transition-transform" />
        </Link>

        {/* Upcoming appointments */}
        <div className="bg-white/4 border border-white/8 rounded-2xl overflow-hidden">
          <div className="flex items-center gap-2 px-6 py-4 border-b border-white/5">
            <Clock size={18} className="text-[#00d4aa]" />
            <h2 className="font-semibold text-white">Ближайшие приёмы</h2>
            <Link to="/patient/appointments" className="ml-auto text-xs text-[#00d4aa] hover:underline">Все записи</Link>
          </div>
          {upcoming.length === 0 ? (
            <div className="text-center py-10 text-white/30 text-sm">
              Нет предстоящих приёмов.{' '}
              <Link to="/patient/doctors" className="text-[#00d4aa] hover:underline">Записаться?</Link>
            </div>
          ) : (
            <div className="divide-y divide-white/4">
              {upcoming.map(a => (
                <div key={a.id} className="flex items-center gap-4 px-6 py-4">
                  <Avatar
                    src={(a.doctor as any)?.profile?.avatar_url}
                    name={(a.doctor as any)?.profile?.name ?? '?'}
                    size={44}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-white">{(a.doctor as any)?.profile?.name ?? '—'}</div>
                    <div className="text-white/40 text-sm">{(a.doctor as any)?.specialty}</div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-white text-sm font-medium">{a.date}</div>
                    <div className="text-white/40 text-xs">{a.time}</div>
                    <StatusBadge status={a.status} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </PatientLayout>
  );
}
