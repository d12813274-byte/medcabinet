import { useEffect, useState } from 'react';
import { Check, X } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { TIME_SLOTS } from '../../types';
import DoctorLayout from './DoctorLayout';

const WEEKDAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
const WEEKDAY_LABELS: Record<string, string> = {
  monday: 'Пн', tuesday: 'Вт', wednesday: 'Ср',
  thursday: 'Чт', friday: 'Пт', saturday: 'Сб', sunday: 'Вс'
};

export default function DoctorSchedule() {
  const { profile } = useAuth();
  const { toast } = useToast();
  const [doctorId, setDoctorId] = useState<string | null>(null);
  const [schedule, setSchedule] = useState<Record<string, string[]>>({});
  const [saving, setSaving] = useState(false);
  const [activeDay, setActiveDay] = useState('monday');

  useEffect(() => {
    if (!profile) return;
    supabase.from('doctors').select('id, schedule').eq('user_id', profile.id).maybeSingle().then(({ data }) => {
      if (data) {
        setDoctorId(data.id);
        setSchedule((data.schedule as Record<string, string[]>) || {});
      }
    });
  }, [profile]);

  function toggleSlot(day: string, slot: string) {
    setSchedule(prev => {
      const daySlots = prev[day] ?? [];
      const exists = daySlots.includes(slot);
      return {
        ...prev,
        [day]: exists ? daySlots.filter(s => s !== slot) : [...daySlots, slot].sort(),
      };
    });
  }

  async function save() {
    if (!doctorId) return;
    setSaving(true);
    const { error } = await supabase.from('doctors').update({ schedule }).eq('id', doctorId);
    setSaving(false);
    if (error) toast('Ошибка сохранения', 'error');
    else toast('Расписание сохранено', 'success');
  }

  const activeSlots = schedule[activeDay] ?? [];

  return (
    <DoctorLayout>
      <div className="p-6 md:p-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-white">Моё расписание</h1>
            <p className="text-white/40 text-sm mt-1">Выберите доступные слоты</p>
          </div>
          <button
            onClick={save}
            disabled={saving}
            className="flex items-center gap-2 bg-[#00d4aa] hover:bg-[#00b894] text-[#0a0f1e] font-bold px-5 py-2.5 rounded-xl transition-all text-sm disabled:opacity-50"
          >
            <Check size={16} />
            {saving ? 'Сохранение...' : 'Сохранить'}
          </button>
        </div>

        {/* Day tabs */}
        <div className="flex gap-2 mb-6 flex-wrap">
          {WEEKDAYS.map(day => {
            const count = (schedule[day] ?? []).length;
            return (
              <button
                key={day}
                onClick={() => setActiveDay(day)}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                  activeDay === day
                    ? 'bg-[#00d4aa]/15 text-[#00d4aa] border border-[#00d4aa]/20'
                    : 'bg-white/4 text-white/50 hover:text-white border border-white/8'
                }`}
              >
                {WEEKDAY_LABELS[day]}
                {count > 0 && (
                  <span className="text-xs bg-[#00d4aa]/20 text-[#00d4aa] px-1.5 py-0.5 rounded-full">{count}</span>
                )}
              </button>
            );
          })}
        </div>

        {/* Time slots grid */}
        <div className="bg-white/4 border border-white/8 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-medium text-white">{WEEKDAY_LABELS[activeDay]} — доступные слоты</h3>
            <div className="flex gap-2 text-xs text-white/40">
              <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-[#00d4aa]/20 border border-[#00d4aa]/30 inline-block" />Выбрано</span>
              <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-white/5 border border-white/10 inline-block" />Нет</span>
            </div>
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
            {TIME_SLOTS.map(slot => {
              const selected = activeSlots.includes(slot);
              return (
                <button
                  key={slot}
                  onClick={() => toggleSlot(activeDay, slot)}
                  className={`py-2.5 rounded-xl text-sm font-medium transition-all ${
                    selected
                      ? 'bg-[#00d4aa]/20 border border-[#00d4aa]/40 text-[#00d4aa]'
                      : 'bg-white/4 border border-white/8 text-white/40 hover:text-white hover:bg-white/8'
                  }`}
                >
                  {slot}
                </button>
              );
            })}
          </div>
        </div>

        {/* Summary */}
        <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
          {WEEKDAYS.slice(0, 5).map(day => {
            const count = (schedule[day] ?? []).length;
            return (
              <div key={day} className="bg-white/4 border border-white/8 rounded-xl p-3 flex items-center justify-between">
                <span className="text-sm text-white/60">{WEEKDAY_LABELS[day]}</span>
                <span className={`text-sm font-semibold ${count > 0 ? 'text-[#00d4aa]' : 'text-white/20'}`}>{count} сл.</span>
              </div>
            );
          })}
        </div>
      </div>
    </DoctorLayout>
  );
}
