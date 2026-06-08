import { useState } from 'react';
import { Settings, DollarSign } from 'lucide-react';
import { useCurrency } from '../../contexts/CurrencyContext';
import { useToast } from '../../contexts/ToastContext';
import { Currency, CURRENCY_NAMES, DEFAULT_EXCHANGE_RATES } from '../../types';
import AdminLayout from './AdminLayout';

export default function AdminSettings() {
  const { currency, exchangeRates, setCurrency } = useCurrency();
  const { toast } = useToast();
  const [saving, setSaving] = useState(false);

  async function handleCurrencyChange(c: Currency) {
    setSaving(true);
    await setCurrency(c);
    setSaving(false);
    toast(`Валюта изменена на ${CURRENCY_NAMES[c]}`, 'success');
  }

  const currencies: Currency[] = ['som', 'rub', 'usd'];
  const currencyIcons: Record<Currency, string> = { som: 'с', rub: '₽', usd: '$' };

  return (
    <AdminLayout>
      <div className="p-6 md:p-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-white">Настройки</h1>
          <p className="text-white/40 text-sm mt-1">Управление системой</p>
        </div>

        {/* Currency section */}
        <div className="bg-white/4 border border-white/8 rounded-2xl p-6 mb-6">
          <div className="flex items-center gap-2 mb-5">
            <DollarSign size={18} className="text-[#00d4aa]" />
            <h2 className="font-semibold text-white">Валюта приложения</h2>
          </div>
          <p className="text-white/40 text-sm mb-5">
            При смене валюты все цены автоматически конвертируются. Базовая валюта — Сом.
          </p>
          <div className="grid grid-cols-3 gap-3">
            {currencies.map(c => (
              <button
                key={c}
                onClick={() => handleCurrencyChange(c)}
                disabled={saving}
                className={`flex flex-col items-center gap-2 p-4 rounded-xl border transition-all ${
                  currency === c
                    ? 'bg-[#00d4aa]/15 border-[#00d4aa]/30 text-[#00d4aa]'
                    : 'bg-white/4 border-white/8 text-white/50 hover:text-white hover:bg-white/8'
                }`}
              >
                <span className="text-2xl font-bold">{currencyIcons[c]}</span>
                <span className="text-sm font-medium">{CURRENCY_NAMES[c]}</span>
                <span className="text-xs opacity-60">×{exchangeRates[c] ?? DEFAULT_EXCHANGE_RATES[c]}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Exchange rates info */}
        <div className="bg-white/4 border border-white/8 rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <Settings size={18} className="text-[#00d4aa]" />
            <h2 className="font-semibold text-white">Курсы обмена</h2>
          </div>
          <div className="grid gap-3">
            {currencies.map(c => (
              <div key={c} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
                <div className="flex items-center gap-3">
                  <span className="w-8 h-8 rounded-lg bg-white/8 flex items-center justify-center text-sm font-bold text-white">
                    {currencyIcons[c]}
                  </span>
                  <span className="text-white/70 text-sm">{CURRENCY_NAMES[c]}</span>
                </div>
                <span className="text-white/50 text-sm">1 с = {exchangeRates[c] ?? DEFAULT_EXCHANGE_RATES[c]} {currencyIcons[c]}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
