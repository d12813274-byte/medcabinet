import { useEffect, useState } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { Notification } from '../../types';
import PatientLayout from './PatientLayout';

export default function PatientNotifications() {
  const { profile } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    if (!profile) return;
    setLoading(true);
    const { data } = await supabase.from('notifications')
      .select('*').eq('user_id', profile.id)
      .order('created_at', { ascending: false }).limit(50);
    setNotifications((data ?? []) as Notification[]);
    setLoading(false);
  }

  useEffect(() => { load(); }, [profile]);

  async function markAllRead() {
    if (!profile) return;
    await supabase.from('notifications').update({ is_read: true }).eq('user_id', profile.id).eq('is_read', false);
    setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
  }

  async function markRead(id: string) {
    await supabase.from('notifications').update({ is_read: true }).eq('id', id);
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
  }

  const unreadCount = notifications.filter(n => !n.is_read).length;

  function timeAgo(dateStr: string) {
    const diff = Date.now() - new Date(dateStr).getTime();
    const m = Math.floor(diff / 60000);
    const h = Math.floor(m / 60);
    const d = Math.floor(h / 24);
    if (d > 0) return `${d} дн. назад`;
    if (h > 0) return `${h} ч. назад`;
    if (m > 0) return `${m} мин. назад`;
    return 'только что';
  }

  return (
    <PatientLayout>
      <div className="p-6 md:p-8 max-w-2xl">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-white">Уведомления</h1>
            {unreadCount > 0 && <p className="text-white/40 text-sm mt-1">{unreadCount} непрочитанных</p>}
          </div>
          {unreadCount > 0 && (
            <button
              onClick={markAllRead}
              className="flex items-center gap-2 text-sm text-[#00d4aa] hover:text-[#00b894] transition-colors"
            >
              <CheckCheck size={16} />
              Прочитать все
            </button>
          )}
        </div>

        {loading ? (
          <div className="text-white/40 text-center py-16">Загрузка...</div>
        ) : notifications.length === 0 ? (
          <div className="text-center py-16">
            <Bell size={40} className="text-white/10 mx-auto mb-3" />
            <p className="text-white/30">Уведомлений нет</p>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {notifications.map(n => (
              <div
                key={n.id}
                onClick={() => !n.is_read && markRead(n.id)}
                className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer transition-all
                  ${!n.is_read ? 'bg-[#00d4aa]/6 border-[#00d4aa]/15 hover:bg-[#00d4aa]/10' : 'bg-white/3 border-white/5 hover:bg-white/5'}`}
              >
                <div className={`w-2 h-2 rounded-full mt-2 shrink-0 ${!n.is_read ? 'bg-[#00d4aa]' : 'bg-white/15'}`} />
                <div className="flex-1">
                  <p className={`text-sm ${!n.is_read ? 'text-white' : 'text-white/50'}`}>{n.message}</p>
                  <p className="text-xs text-white/25 mt-1">{timeAgo(n.created_at)}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </PatientLayout>
  );
}
