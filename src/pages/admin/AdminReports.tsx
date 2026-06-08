import { useEffect, useState } from 'react';
import { TrendingUp, DollarSign, Calendar, Users } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useCurrency } from '../../contexts/CurrencyContext';
import AdminLayout from './AdminLayout';

interface RevenueData {
  today: number;
  thisMonth: number;
  thisYear: number;
  totalCompleted: number;
  specialtyRevenue: Array<{ specialty: string; revenue: number; count: number }>;
}

export default function AdminReports() {
  const [data, setData] = useState<RevenueData>({
    today: 0,
    thisMonth: 0,
    thisYear: 0,
    totalCompleted: 0,
    specialtyRevenue: [],
  });
  const { format } = useCurrency();

  useEffect(() => {
    async function load() {
      const now = new Date();
      const today = now.toISOString().split('T')[0];
      const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];
      const yearStart = new Date(now.getFullYear(), 0, 1).toISOString().split('T')[0];

      const [todayRes, monthRes, yearRes, specialtyRes] = await Promise.all([
        supabase.from('appointments').select('price').eq('date', today).eq('status', 'completed'),
        supabase.from('appointments').select('price').gte('date', monthStart).eq('status', 'completed'),
        supabase.from('appointments').select('price').gte('date', yearStart).eq('status', 'completed'),
        supabase.from('appointments').select(`
          price,
          doctor:doctors(specialty)
        `).eq('status', 'completed'),
      ]);

      const sum = (arr: { price: number }[]) => arr.reduce((s, a) => s + (a.price || 0), 0);
      const todayRevenue = sum(todayRes.data ?? []);
      const monthRevenue = sum(monthRes.data ?? []);
      const yearRevenue = sum(yearRes.data ?? []);

      // Group by specialty
      const specialtyMap: Record<string, { revenue: number; count: number }> = {};
      (specialtyRes.data ?? []).forEach((a: { price: number; doctor: { specialty: string } | null }) => {
        const spec = a.doctor?.specialty ?? 'Другое';
        if (!specialtyMap[spec]) specialtyMap[spec] = { revenue: 0, count: 0 };
        specialtyMap[spec].revenue += a.price || 0;
        specialtyMap[spec].count++;
      });

      const specialtyRevenue = Object.entries(specialtyMap)
        .map(([specialty, v]) => ({ specialty, ...v }))
        .sort((a, b) => b.revenue - a.revenue);

      setData({
        today: todayRevenue,
        thisMonth: monthRevenue,
        thisYear: yearRevenue,
        totalCompleted: yearRes.data?.length ?? 0,
        specialtyRevenue,
      });
    }
    load();
  }, []);

  const cards = [
    { label: 'Сегодня', value: format(data.today), icon: <DollarSign size={20} />, color: '#00d4aa' },
    { label: 'Этот месяц', value: format(data.thisMonth), icon: <Calendar size={20} />, color: '#3b82f6' },
    { label: 'Этот год', value: format(data.thisYear), icon: <TrendingUp size={20} />, color: '#f59e0b' },
    { label: 'Завершённых приёмов', value: data.totalCompleted, icon: <Users size={20} />, color: '#00d4aa' },
  ];

  const maxRevenue = Math.max(...data.specialtyRevenue.map(s => s.revenue), 1);

  return (
    <AdminLayout>
      <div className="p-6 md:p-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-white">Финансовые отчёты</h1>
          <p className="text-white/40 text-sm mt-1">Доходы и аналитика</p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {cards.map(c => (
            <div key={c.label} className="bg-white/4 border border-white/8 rounded-2xl p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="text-white/30 text-sm">{c.label}</div>
                <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: c.color + '20', color: c.color }}>
                  {c.icon}
                </div>
              </div>
              <div className="text-xl font-bold text-white">{c.value}</div>
            </div>
          ))}
        </div>

        {/* Specialty breakdown */}
        <div className="bg-white/4 border border-white/8 rounded-2xl p-6">
          <h2 className="font-semibold text-white mb-5">Доход по специальностям</h2>
          {data.specialtyRevenue.length === 0 ? (
            <p className="text-white/30 text-sm text-center py-8">Нет завершённых приёмов</p>
          ) : (
            <div className="flex flex-col gap-4">
              {data.specialtyRevenue.map(s => (
                <div key={s.specialty}>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-sm text-white/80">{s.specialty}</span>
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-white/40">{s.count} приёмов</span>
                      <span className="text-sm font-semibold text-[#00d4aa]">{format(s.revenue)}</span>
                    </div>
                  </div>
                  <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{ width: `${(s.revenue / maxRevenue) * 100}%`, background: 'linear-gradient(90deg, #00d4aa, #00b894)' }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
