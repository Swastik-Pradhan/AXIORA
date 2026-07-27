import { createContext, useContext, useState, useEffect } from 'react';
import { CURRENCIES, formatCurrency as formatHelper } from '../utils/formatters';

const CurrencyContext = createContext();

export const CurrencyProvider = ({ children }) => {
  const [currency, setCurrency] = useState(() => {
    return localStorage.getItem('axiora_currency') || 'INR';
  });

  useEffect(() => {
    localStorage.setItem('axiora_currency', currency);
  }, [currency]);

  const formatAmount = (amount) => {
    return formatHelper(amount, currency);
  };

  const symbol = CURRENCIES[currency]?.symbol || '₹';

  return (
    <CurrencyContext.Provider value={{ currency, setCurrency, formatAmount, symbol, currencies: Object.keys(CURRENCIES) }}>
      {children}
    </CurrencyContext.Provider>
  );
};

export const useCurrency = () => useContext(CurrencyContext);
