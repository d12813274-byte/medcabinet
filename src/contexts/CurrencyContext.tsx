import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { supabase } from '../lib/supabase';
import { Currency, CURRENCY_LABELS, DEFAULT_EXCHANGE_RATES } from '../types';

interface CurrencyContextType {
  currency: Currency;
  exchangeRates: Record<Currency, number>;
  setCurrency: (c: Currency) => Promise<void>;
  format: (priceInSom: number) => string;
  convert: (priceInSom: number) => number;
}

const CurrencyContext = createContext<CurrencyContextType | null>(null);

export function CurrencyProvider({ children }: { children: ReactNode }) {
  const [currency, setCurrencyState] = useState<Currency>('som');
  const [exchangeRates, setExchangeRates] = useState<Record<Currency, number>>(DEFAULT_EXCHANGE_RATES);
  const [settingsId, setSettingsId] = useState<string | null>(null);

  useEffect(() => {
    supabase.from('app_settings').select('*').limit(1).maybeSingle().then(({ data }) => {
      if (data) {
        setCurrencyState(data.currency as Currency);
        setExchangeRates(data.exchange_rates as Record<Currency, number>);
        setSettingsId(data.id);
      }
    });
  }, []);

  async function setCurrency(c: Currency) {
    setCurrencyState(c);
    if (settingsId) {
      await supabase.from('app_settings').update({ currency: c, updated_at: new Date().toISOString() }).eq('id', settingsId);
    }
  }

  function convert(priceInSom: number): number {
    const rate = exchangeRates[currency] ?? 1;
    return Math.round(priceInSom * rate);
  }

  function format(priceInSom: number): string {
    const converted = convert(priceInSom);
    const symbol = CURRENCY_LABELS[currency];
    if (currency === 'usd') return `$${converted}`;
    return `${converted} ${symbol}`;
  }

  return (
    <CurrencyContext.Provider value={{ currency, exchangeRates, setCurrency, format, convert }}>
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  const ctx = useContext(CurrencyContext);
  if (!ctx) throw new Error('useCurrency must be used within CurrencyProvider');
  return ctx;
}
