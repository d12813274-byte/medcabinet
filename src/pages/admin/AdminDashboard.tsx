import { useEffect, useState } from 'react';
import { Users, Calendar, TrendingUp, Clock } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useCurrency } from '../../contexts/CurrencyContext';
import AdminLayout from './AdminLayout';

interface Stats {
  totalDoctors: number;
  totalPatients: number;
  todayAppointments: number;
  monthRevenue: number;
  recentAppointments: Array<{
    id: string;
    date: string;
    time: string;
    status: string;
    price: number;
    patient_name: string;
    doctor_name: string;
  }>;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats>({
    totalDoctors: 0,
    totalPatients: 0,
    todayAppointments: 0,
    monthRevenue: 0,
    recentAppointments: [],
  });
  const { format } = useCurrency();

  useEffect(() => {
    async function load() {
      const today = new Date().toISOString().split('T')[0];
      const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0];

      const [doctorsRes, patientsRes, todayRes, monthRes, recentRes] = await Promise.all([
        supabase.from('doctors').select('id', { count: 'exact', head: true }),
        supabase.from('profiles').select('id', { count: 'exact', head: true }).eq('role', 'patient'),
        supabase.from('appointments').select('id', { count: 'exact', head: true }).eq('date', today),
        supabase.from('appointments').select('price').gte('date', monthStart).eq('status', 'completed'),
        supabase.from('appointments').select(`
          id, date, time, status, price,
          patient:profiles!appointments_patient_id_fkey(name),
          doctor:doctors(profile:profiles(name))
        `).order('created_at', { ascending: false }).limit(8),
      ]);

      const monthRevenue = (monthRes.data ?? []).reduce((sum: number, a: { price: number }) => sum + (a.price || 0), 0);

      const recentAppointments = (recentRes.data ?? []).map((a: {
        id: string; date: string; time: string; status: string; price: number;
        patient: { name: string } | null;
        doctor: { profile: { name: string } | null } | null;
      }) => ({
        id: a.id,
        date: a.date,
        time: a.time,
        status: a.status,
        price: a.price,
        patient_name: a.patient?.name ?? '—',
        doctor_name: a.doctor?.profile?.name ?? '—',
      }));

      setStats({
        totalDoctors: doctorsRes.count ?? 0,
        totalPatients: patientsRes.count ?? 0,
        todayAppointments: todayRes.count ?? 0,
        monthRevenue,
        recentAppointments,
      });
    }
    load();
  }, []);

  const statCards = [
    { label: 'Врачей', value: stats.totalDoctors, icon: <Users size={22} />, color: '#00d4aa' },
    { label: 'Пациентов', value: stats.totalPatients, icon: <Users size={22} />, color: '#3b82f6' },
    { label: 'Записей сегодня', value: stats.todayAppointments, icon: <Calendar size={22} />, color: '#f59e0b' },
    { label: 'Доход за месяц', value: format(stats.monthRevenue), icon: <TrendingUp size={22} />, color: '#00d4aa' },
  ];

  const statusMap: Record<string, { label: string; cls: string }> = {
    pending: { label: 'Ожидает', cls: 'text-yellow-400' },
    confirmed: { label: 'Подтверждено', cls: 'text-blue-400' },
    completed: { label: 'Завершён', cls: 'text-[#00d4aa]' },
    cancelled: { label: 'Отменён', cls: 'text-red-400' },
  };

  return (
    <AdminLayout>
      <div className="p-6 md:p-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-white">Панель администратора</h1>
          <p className="text-white/40 text-sm mt-1">Общая статистика системы</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {statCards.map(card => (
            <div key={card.label} className="bg-white/4 border border-white/8 rounded-2xl p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="text-white/30 text-sm">{card.label}</div>
                <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: card.color + '20', color: card.color }}>
                  {card.icon}
                </div>
              </div>
              <div className="text-2xl font-bold text-white">{card.value}</div>
            </div>
          ))}
        </div>

        {/* Recent appointments */}
        <div className="bg-white/4 border border-white/8 rounded-2xl overflow-hidden">
          <div className="flex items-center gap-2 px-6 py-4 border-b border-white/5">
            <Clock size={18} className="text-[#00d4aa]" />
            <h2 className="font-semibold text-white">Последние записи</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/5">
                  <th className="text-left px-6 py-3 text-white/30 text-xs font-semibold uppercase">Пациент</th>
                  <th className="text-left px-6 py-3 text-white/30 text-xs font-semibold uppercase">Врач</th>
                  <th className="text-left px-6 py-3 text-white/30 text-xs font-semibold uppercase">Дата/время</th>
                  <th className="text-left px-6 py-3 text-white/30 text-xs font-semibold uppercase">Статус</th>
                  <th className="text-right px-6 py-3 text-white/30 text-xs font-semibold uppercase">Сумма</th>
                </tr>
              </thead>
              <tbody>
                {stats.recentAppointments.length === 0 && (
                  <tr><td colSpan={5} className="text-center py-8 text-white/30 text-sm">Нет записей</td></tr>
                )}
                {stats.recentAppointments.map(a => (
                  <tr key={a.id} className="border-b border-white/3 hover:bg-white/2 transition-colors">
                    <td className="px-6 py-3 text-white text-sm">{a.patient_name}</td>
                    <td className="px-6 py-3 text-white/60 text-sm">{a.doctor_name}</td>
                    <td className="px-6 py-3 text-white/60 text-sm">{a.date} {a.time}</td>
                    <td className="px-6 py-3">
                      <span className={`text-xs font-semibold ${statusMap[a.status]?.cls ?? 'text-white/40'}`}>
                        {statusMap[a.status]?.label ?? a.status}
                      </span>
                    </td>
                    <td className="px-6 py-3 text-right text-[#00d4aa] font-semibold text-sm">{format(a.price)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
