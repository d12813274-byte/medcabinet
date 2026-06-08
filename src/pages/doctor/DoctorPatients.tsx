import { useEffect, useState } from 'react';
import { MessageSquare, Check } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { useCurrency } from '../../contexts/CurrencyContext';
import { useToast } from '../../contexts/ToastContext';
import { AppointmentStatus } from '../../types';
import StatusBadge from '../../components/ui/StatusBadge';
import Avatar from '../../components/ui/Avatar';
import DoctorLayout from './DoctorLayout';

interface AppRow {
  id: string;
  date: string;
  time: string;
  status: AppointmentStatus;
  price: number;
  notes: string;
  patient_id: string;
  patient_name: string;
  patient_phone: string;
  patient_avatar: string;
}

export default function DoctorPatients() {
  const { profile } = useAuth();
  const { format } = useCurrency();
  const { toast } = useToast();
  const [appointments, setAppointments] = useState<AppRow[]>([]);
  const [editingNote, setEditingNote] = useState<string | null>(null);
  const [noteText, setNoteText] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!profile) return;
    async function load() {
      setLoading(true);
      const { data: doc } = await supabase.from('doctors').select('id').eq('user_id', profile!.id).maybeSingle();
      if (!doc) { setLoading(false); return; }

      const { data } = await supabase.from('appointments').select(`
        id, date, time, status, price, notes, patient_id,
        patient:profiles!appointments_patient_id_fkey(name, phone, avatar_url)
      `).eq('doctor_id', doc.id).order('date', { ascending: false }).order('time');

      setAppointments((data ?? []).map((a: {
        id: string; date: string; time: string; status: AppointmentStatus; price: number; notes: string; patient_id: string;
        patient: { name: string; phone: string; avatar_url: string } | null;
      }) => ({
        id: a.id,
        date: a.date,
        time: a.time,
        status: a.status,
        price: a.price,
        notes: a.notes ?? '',
        patient_id: a.patient_id,
        patient_name: a.patient?.name ?? '—',
        patient_phone: a.patient?.phone ?? '—',
        patient_avatar: a.patient?.avatar_url ?? '',
      })));
      setLoading(false);
    }
    load();
  }, [profile]);

  async function markCompleted(id: string) {
    await supabase.from('appointments').update({ status: 'completed' }).eq('id', id);
    setAppointments(prev => prev.map(a => a.id === id ? { ...a, status: 'completed' } : a));
    toast('Приём завершён', 'success');
  }

  async function saveNote(id: string) {
    await supabase.from('appointments').update({ notes: noteText }).eq('id', id);
    setAppointments(prev => prev.map(a => a.id === id ? { ...a, notes: noteText } : a));
    setEditingNote(null);
    toast('Заметка сохранена', 'success');
  }

  return (
    <DoctorLayout>
      <div className="p-6 md:p-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-white">Мои пациенты</h1>
          <p className="text-white/40 text-sm mt-1">Все записи на приём</p>
        </div>

        {loading ? (
          <div className="text-white/40 text-center py-16">Загрузка...</div>
        ) : (
          <div className="flex flex-col gap-3">
            {appointments.length === 0 && (
              <div className="text-center py-16 text-white/30">Нет записей</div>
            )}
            {appointments.map(a => (
              <div key={a.id} className="bg-white/4 border border-white/8 rounded-2xl p-5">
                <div className="flex items-start gap-4">
                  <Avatar src={a.patient_avatar} name={a.patient_name} size={44} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center flex-wrap gap-2 mb-1">
                      <span className="font-semibold text-white">{a.patient_name}</span>
                      <StatusBadge status={a.status} />
                    </div>
                    <div className="text-white/40 text-sm">{a.patient_phone}</div>
                    <div className="text-white/30 text-xs mt-1">{a.date} в {a.time} — {format(a.price)}</div>
                    {a.notes && editingNote !== a.id && (
                      <div className="mt-2 text-sm text-white/50 bg-white/4 rounded-lg px-3 py-2 italic">"{a.notes}"</div>
                    )}
                    {editingNote === a.id && (
                      <div className="mt-3 flex gap-2">
                        <textarea
                          value={noteText}
                          onChange={e => setNoteText(e.target.value)}
                          placeholder="Заметка по пациенту..."
                          rows={2}
                          className="flex-1 bg-white/8 border border-white/15 rounded-xl px-3 py-2 text-white text-sm placeholder-white/30 focus:outline-none focus:border-[#00d4aa]/50 resize-none"
                        />
                        <div className="flex flex-col gap-2">
                          <button onClick={() => saveNote(a.id)} className="w-8 h-8 rounded-lg bg-[#00d4aa]/15 text-[#00d4aa] hover:bg-[#00d4aa]/25 flex items-center justify-center"><Check size={14} /></button>
                          <button onClick={() => setEditingNote(null)} className="w-8 h-8 rounded-lg bg-white/5 text-white/40 hover:text-white flex items-center justify-center text-xs">✕</button>
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="flex flex-col gap-2 shrink-0">
                    <button
                      onClick={() => { setEditingNote(a.id); setNoteText(a.notes); }}
                      className="w-8 h-8 rounded-lg bg-white/5 text-white/40 hover:text-white flex items-center justify-center transition-all"
                      title="Добавить заметку"
                    >
                      <MessageSquare size={14} />
                    </button>
                    {a.status !== 'completed' && a.status !== 'cancelled' && (
                      <button
                        onClick={() => markCompleted(a.id)}
                        className="w-8 h-8 rounded-lg bg-[#00d4aa]/10 text-[#00d4aa] hover:bg-[#00d4aa]/20 flex items-center justify-center transition-all"
                        title="Завершить"
                      >
                        <Check size={14} />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DoctorLayout>
  );
}
