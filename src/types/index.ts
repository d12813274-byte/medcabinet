export type UserRole = 'admin' | 'doctor' | 'patient';
export type AppointmentStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';
export type Currency = 'som' | 'rub' | 'usd';

export interface Profile {
  id: string;
  email: string;
  role: UserRole;
  name: string;
  phone: string;
  avatar_url: string;
  created_at: string;
}

export interface Doctor {
  id: string;
  user_id: string;
  specialty: string;
  position: string;
  price: number;
  bio: string;
  schedule: Record<string, string[]>;
  created_at: string;
  profile?: Profile;
}

export interface Appointment {
  id: string;
  patient_id: string;
  doctor_id: string;
  date: string;
  time: string;
  status: AppointmentStatus;
  price: number;
  currency: string;
  notes: string;
  created_at: string;
  patient?: Profile;
  doctor?: Doctor;
}

export interface Notification {
  id: string;
  user_id: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

export interface AppSettings {
  id: string;
  currency: Currency;
  exchange_rates: Record<Currency, number>;
  updated_at: string;
}

export const SPECIALTIES = [
  { label: 'Терапевт', price: 2000 },
  { label: 'Кардиолог', price: 3500 },
  { label: 'Невролог', price: 3000 },
  { label: 'Стоматолог', price: 4000 },
  { label: 'Дерматолог', price: 2500 },
  { label: 'Педиатр', price: 2000 },
];

export const CURRENCY_LABELS: Record<Currency, string> = {
  som: 'с',
  rub: '₽',
  usd: '$',
};

export const CURRENCY_NAMES: Record<Currency, string> = {
  som: 'Сом',
  rub: 'Рубль',
  usd: 'Доллар',
};

export const DEFAULT_EXCHANGE_RATES: Record<Currency, number> = {
  som: 1,
  rub: 1.2,
  usd: 0.012,
};

export const TIME_SLOTS = [
  '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
  '12:00', '12:30', '13:00', '13:30', '14:00', '14:30',
  '15:00', '15:30', '16:00', '16:30', '17:00', '17:30',
];
