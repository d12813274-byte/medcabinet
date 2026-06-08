import { useEffect, useState } from 'react';
import { Search, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { useCurrency } from '../../contexts/CurrencyContext';
import { useToast } from '../../contexts/ToastContext';
import { Doctor, Profile, SPECIALTIES, TIME_SLOTS } from '../../types';
import Avatar from '../../components/ui/Avatar';
import PatientLayout from './PatientLayout';

interface DoctorRow extends Doctor {
  profile: Profile;
}

const WEEKDAY_NAMES = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];
const WEEKDAY_KEYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];

export default function PatientDoctors() {
  const { profile } = useAuth();
  const { format } = useCurrency();
  const { toast } = useToast();
  const [doctors, setDoctors] = useState<DoctorRow[]>([]);
  const [specialty, setSpecialty] = useState('');
  const [search, setSearch] = useState('');
  const [selectedDoctor, setSelectedDoctor] = useState<DoctorRow | null>(null);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [bookedSlots, setBookedSlots] = useState<string[]>([]);
  const [booking, setBooking] = useState(false);
  const [calendarOffset, setCalendarOffset] = useState(0);

  useEffect(() => {
    supabase.from('doctors').select('*, profile:profiles(*)')
      .order('created_at').then(({ data }) => {
        setDoctors((data ?? []) as DoctorRow[]);
      });
  }, []);

  useEffect(() => {
    if (!selectedDoctor || !selectedDate) return;
    supabase.from('appointments')
      .select('time')
      .eq('doctor_id', selectedDoctor.id)
      .eq('date', selectedDate)
      .in('status', ['pending', 'confirmed'])
      .then(({ data }) => {
        setBookedSlots((data ?? []).map((a: { time: string }) => a.time));
      });
  }, [selectedDoctor, selectedDate]);

  const filtered = doctors.filter(d => {
    const matchSpec = !specialty || d.specialty === specialty;
    const matchSearch = !search || d.profile?.name?.toLowerCase().includes(search.toLowerCase()) ||
      d.specialty.toLowerCase().includes(search.toLowerCase());
    return matchSpec && matchSearch;
  });

  // Calendar: 7 days from today + offset
  const today = new Date();
  const calDays = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today);
    d.setDate(today.getDate() + calendarOffset * 7 + i);
    return d;
  });

  function getDayKey(d: Date) {
    return WEEKDAY_KEYS[d.getDay()];
  }

  function getAvailableSlots(d: Date): string[] {
    if (!selectedDoctor?.schedule) return [];
    const key = getDayKey(d);
    return (selectedDoctor.schedule[key] ?? []);
  }

  async function book() {
    if (!profile || !selectedDoctor || !selectedDate || !selectedTime) return;
    setBooking(true);
    const { error } = await supabase.from('appointments').insert({
      patient_id: profile.id,
      doctor_id: selectedDoctor.id,
      date: selectedDate,
      time: selectedTime,
      status: 'pending',
      price: selectedDoctor.price,
      currency: 'som',
    });
    if (error) {
      toast('Ошибка записи: ' + error.message, 'error');
    } else {
      // Create notification for patient
      await supabase.from('notifications').insert({
        user_id: profile.id,
        message: `Вы записаны к врачу ${selectedDoctor.profile?.name} на ${selectedDate} в ${selectedTime}`,
      });
      toast('Вы успешно записаны!', 'success');
      setSelectedDoctor(null);
      setSelectedDate('');
      setSelectedTime('');
    }
    setBooking(false);
  }

  return (
    <PatientLayout>
      <div className="p-6 md:p-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-white">Найти врача</h1>
          <p className="text-white/40 text-sm mt-1">Выберите специалиста и запишитесь</p>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Поиск по имени или специальности..."
              className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-[#00d4aa]/60 transition-all text-sm"
            />
          </div>
          <select
            value={specialty}
            onChange={e => setSpecialty(e.target.value)}
            className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#00d4aa]/60 transition-all text-sm"
          >
            <option value="" className="bg-[#0e1528]">Все специальности</option>
            {SPECIALTIES.map(s => <option key={s.label} value={s.label} className="bg-[#0e1528]">{s.label}</option>)}
          </select>
        </div>

        {/* Doctors grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(d => (
            <div key={d.id} className="bg-white/4 border border-white/8 rounded-2xl p-5 hover:border-[#00d4aa]/20 transition-all group">
              <div className="flex items-start gap-3 mb-4">
                <Avatar src={d.profile?.avatar_url} name={d.profile?.name ?? '?'} size={52} />
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-white">{d.profile?.name ?? '—'}</div>
                  <div className="text-[#00d4aa] text-xs mt-0.5">{d.specialty}</div>
                  <div className="text-white/40 text-xs mt-0.5">{d.position}</div>
                </div>
              </div>
              {d.bio && <p className="text-white/40 text-xs mb-4 line-clamp-2">{d.bio}</p>}
              <div className="flex items-center justify-between">
                <div className="text-white font-semibold">{format(d.price)}</div>
                <button
                  onClick={() => { setSelectedDoctor(d); setSelectedDate(''); setSelectedTime(''); setCalendarOffset(0); }}
                  className="bg-[#00d4aa]/15 hover:bg-[#00d4aa]/25 text-[#00d4aa] border border-[#00d4aa]/20 text-xs font-semibold px-4 py-2 rounded-xl transition-all"
                >
                  Записаться
                </button>
              </div>
            </div>
          ))}
          {filtered.length === 0 && (
            <div className="col-span-full text-center py-12 text-white/30">Врачи не найдены</div>
          )}
        </div>

        {/* Booking modal */}
        {selectedDoctor && (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-[#0e1528] border border-white/10 rounded-2xl w-full max-w-lg my-4">
              <div className="flex items-center justify-between p-6 border-b border-white/5">
                <div className="flex items-center gap-3">
                  <Avatar src={selectedDoctor.profile?.avatar_url} name={selectedDoctor.profile?.name ?? '?'} size={44} />
                  <div>
                    <div className="font-semibold text-white">{selectedDoctor.profile?.name}</div>
                    <div className="text-[#00d4aa] text-sm">{selectedDoctor.specialty}</div>
                  </div>
                </div>
                <button onClick={() => setSelectedDoctor(null)} className="text-white/40 hover:text-white p-1"><X size={20} /></button>
              </div>

              <div className="p-6">
                {/* Price */}
                <div className="bg-[#00d4aa]/8 border border-[#00d4aa]/15 rounded-xl px-4 py-3 mb-5 flex items-center justify-between">
                  <span className="text-white/60 text-sm">Стоимость консультации</span>
                  <span className="text-[#00d4aa] font-bold">{format(selectedDoctor.price)}</span>
                </div>

                {/* Calendar */}
                <div className="mb-5">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm font-medium text-white/70">Выберите дату</span>
                    <div className="flex gap-1">
                      <button onClick={() => setCalendarOffset(o => Math.max(0, o - 1))} disabled={calendarOffset === 0}
                        className="w-7 h-7 rounded-lg bg-white/5 text-white/40 hover:text-white flex items-center justify-center disabled:opacity-30">
                        <ChevronLeft size={14} />
                      </button>
                      <button onClick={() => setCalendarOffset(o => o + 1)}
                        className="w-7 h-7 rounded-lg bg-white/5 text-white/40 hover:text-white flex items-center justify-center">
                        <ChevronRight size={14} />
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-7 gap-1">
                    {calDays.map(d => {
                      const dateStr = d.toISOString().split('T')[0];
                      const available = getAvailableSlots(d).length > 0;
                      const isSelected = selectedDate === dateStr;
                      const isPast = d < new Date(today.setHours(0, 0, 0, 0));
                      return (
                        <button
                          key={dateStr}
                          onClick={() => { if (!isPast && available) { setSelectedDate(dateStr); setSelectedTime(''); } }}
                          disabled={isPast || !available}
                          className={`flex flex-col items-center py-2.5 rounded-xl text-xs transition-all
                            ${isSelected ? 'bg-[#00d4aa]/20 border border-[#00d4aa]/40 text-[#00d4aa]' :
                              isPast || !available ? 'opacity-30 cursor-not-allowed text-white/30' :
                              'bg-white/4 hover:bg-white/8 border border-white/8 text-white/70 cursor-pointer'}`}
                        >
                          <span className="opacity-60 text-[10px]">{WEEKDAY_NAMES[d.getDay()]}</span>
                          <span className="font-semibold mt-0.5">{d.getDate()}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Time slots */}
                {selectedDate && (
                  <div className="mb-5">
                    <div className="text-sm font-medium text-white/70 mb-3">Выберите время</div>
                    <div className="grid grid-cols-4 gap-2">
                      {getAvailableSlots(new Date(selectedDate + 'T12:00:00')).length === 0 ? (
                        <div className="col-span-4 text-center py-3 text-white/30 text-sm">Нет свободных слотов</div>
                      ) : (
                        getAvailableSlots(new Date(selectedDate + 'T12:00:00')).map(slot => {
                          const booked = bookedSlots.includes(slot);
                          const isSelected = selectedTime === slot;
                          return (
                            <button
                              key={slot}
                              onClick={() => { if (!booked) setSelectedTime(slot); }}
                              disabled={booked}
                              className={`py-2 rounded-xl text-sm font-medium transition-all
                                ${isSelected ? 'bg-[#00d4aa]/20 border border-[#00d4aa]/40 text-[#00d4aa]' :
                                  booked ? 'bg-white/3 border border-white/5 text-white/20 cursor-not-allowed' :
                                  'bg-white/5 border border-white/10 text-white/60 hover:text-white hover:bg-white/10'}`}
                            >
                              {slot}
                            </button>
                          );
                        })
                      )}
                    </div>
                    <div className="flex gap-3 mt-2 text-xs text-white/30">
                      <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-[#00d4aa]/20 border border-[#00d4aa]/30 inline-block" />Свободно</span>
                      <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-white/5 border border-white/8 inline-block" />Занято</span>
                    </div>
                  </div>
                )}

                <button
                  onClick={book}
                  disabled={!selectedDate || !selectedTime || booking}
                  className="w-full bg-[#00d4aa] hover:bg-[#00b894] text-[#0a0f1e] font-bold py-3 rounded-xl transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  {booking ? 'Запись...' : selectedDate && selectedTime ? `Записаться на ${selectedDate} в ${selectedTime}` : 'Выберите дату и время'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </PatientLayout>
  );
}
