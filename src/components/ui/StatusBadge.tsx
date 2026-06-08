import { AppointmentStatus } from '../../types';

const config: Record<AppointmentStatus, { label: string; cls: string }> = {
  pending: { label: 'Ожидает', cls: 'bg-yellow-500/15 text-yellow-400 border-yellow-500/20' },
  confirmed: { label: 'Подтверждено', cls: 'bg-blue-500/15 text-blue-400 border-blue-500/20' },
  completed: { label: 'Завершён', cls: 'bg-[#00d4aa]/15 text-[#00d4aa] border-[#00d4aa]/20' },
  cancelled: { label: 'Отменён', cls: 'bg-red-500/15 text-red-400 border-red-500/20' },
};

export default function StatusBadge({ status }: { status: AppointmentStatus }) {
  const { label, cls } = config[status] ?? config.pending;
  return (
    <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${cls}`}>{label}</span>
  );
}
