import { useEffect, useState } from 'react';
import { Calendar, Download } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useCurrency } from '../../contexts/CurrencyContext';
import { useToast } from '../../contexts/ToastContext';
import StatusBadge from '../../components/ui/StatusBadge';
import { AppointmentStatus } from '../../types';
import AdminLayout from './AdminLayout';

interface AppRow {
  id: string;
  date: string;
  time: string;
  status: AppointmentStatus;
  price: number;
  notes: string;
  patient_name: string;
  doctor_name: string;
  doctor_specialty: string;
}

export default function AdminAppointments() {
  const [appointments, setAppointments] = useState<AppRow[]>([]);
  const [filter, setFilter] = useState<AppointmentStatus | 'all'>('all');
  const [loading, setLoading] = useState(true);
  const { format } = useCurrency();
  const { toast } = useToast();

  async function load() {
    setLoading(true);
    let query = supabase.from('appointments').select(`
      id, date, time, status, price, notes,
      patient:profiles!appointments_patient_id_fkey(name),
      doctor:doctors(specialty, profile:profiles(name))
    `).order('date', { ascending: false }).order('time', { ascending: false });

    if (filter !== 'all') query = query.eq('status', filter);
    const { data } = await query.limit(100);

    setAppointments((data ?? []).map((a: {
      id: string; date: string; time: string; status: AppointmentStatus; price: number; notes: string;
      patient: { name: string } | null;
      doctor: { specialty: string; profile: { name: string } | null } | null;
    }) => ({
      id: a.id,
      date: a.date,
      time: a.time,
      status: a.status,
      price: a.price,
      notes: a.notes,
      patient_name: a.patient?.name ?? '—',
      doctor_name: a.doctor?.profile?.name ?? '—',
      doctor_specialty: a.doctor?.specialty ?? '—',
    })));
    setLoading(false);
  }

  useEffect(() => { load(); }, [filter]);

  async function updateStatus(id: string, status: AppointmentStatus) {
    await supabase.from('appointments').update({ status }).eq('id', id);
    toast('Статус обновлён', 'success');
    load();
  }

  function exportCSV() {
    const header = 'ID,Пациент,Врач,Специальность,Дата,Время,Статус,Сумма';
    const rows = appointments.map(a =>
      `${a.id},${a.patient_name},${a.doctor_name},${a.doctor_specialty},${a.date},${a.time},${a.status},${a.price}`
    );
    const csv = [header, ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `appointments_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    toast('CSV экспортирован', 'success');
  }

  const statuses: Array<AppointmentStatus | 'all'> = ['all', 'pending', 'confirmed', 'completed', 'cancelled'];
  const statusLabels: Record<string, string> = { all: 'Все', pending: 'Ожидает', confirmed: 'Подтверждено', completed: 'Завершён', cancelled: 'Отменён' };

  return (
    <AdminLayout>
      <div className="p-6 md:p-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-white">Все записи</h1>
            <p className="text-white/40 text-sm mt-1">Управление приёмами</p>
          </div>
          <button
            onClick={exportCSV}
            className="flex items-center gap-2 bg-white/8 hover:bg-white/12 border border-white/10 text-white/70 hover:text-white font-medium px-4 py-2.5 rounded-xl transition-all text-sm"
          >
            <Download size={16} />
            Экспорт CSV
          </button>
        </div>

        {/* Filter tabs */}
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
          <div className="bg-white/4 border border-white/8 rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/5">
                    {['Пациент', 'Врач', 'Специальность', 'Дата', 'Время', 'Статус', 'Сумма', 'Действие'].map(h => (
                      <th key={h} className="text-left px-5 py-3 text-white/30 text-xs font-semibold uppercase whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {appointments.length === 0 && (
                    <tr><td colSpan={8} className="text-center py-8 text-white/30 text-sm">Нет записей</td></tr>
                  )}
                  {appointments.map(a => (
                    <tr key={a.id} className="border-b border-white/3 hover:bg-white/2 transition-colors">
                      <td className="px-5 py-3 text-white text-sm whitespace-nowrap">{a.patient_name}</td>
                      <td className="px-5 py-3 text-white/60 text-sm whitespace-nowrap">{a.doctor_name}</td>
                      <td className="px-5 py-3 text-white/40 text-sm whitespace-nowrap">{a.doctor_specialty}</td>
                      <td className="px-5 py-3 text-white/60 text-sm whitespace-nowrap">{a.date}</td>
                      <td className="px-5 py-3 text-white/60 text-sm">{a.time}</td>
                      <td className="px-5 py-3"><StatusBadge status={a.status} /></td>
                      <td className="px-5 py-3 text-[#00d4aa] font-semibold text-sm whitespace-nowrap">{format(a.price)}</td>
                      <td className="px-5 py-3">
                        <select
                          value={a.status}
                          onChange={e => updateStatus(a.id, e.target.value as AppointmentStatus)}
                          className="bg-white/8 border border-white/10 rounded-lg px-2 py-1 text-white text-xs focus:outline-none"
                        >
                          {(['pending', 'confirmed', 'completed', 'cancelled'] as AppointmentStatus[]).map(s => (
                            <option key={s} value={s} className="bg-[#0e1528]">{statusLabels[s]}</option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
