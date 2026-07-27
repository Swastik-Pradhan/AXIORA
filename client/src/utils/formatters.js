// Currency symbols and locale formatting for genuine fintech feel
export const CURRENCIES = {
  INR: { symbol: '₹', locale: 'en-IN', name: 'Indian Rupee' },
  USD: { symbol: '$', locale: 'en-US', name: 'US Dollar' },
  EUR: { symbol: '€', locale: 'en-DE', name: 'Euro' },
  GBP: { symbol: '£', locale: 'en-GB', name: 'British Pound' },
  JPY: { symbol: '¥', locale: 'ja-JP', name: 'Japanese Yen' }
};

const DEFAULT_CURRENCY = 'INR';

export const getCurrencySymbol = (currencyCode = DEFAULT_CURRENCY) => {
  return CURRENCIES[currencyCode]?.symbol || CURRENCIES.INR.symbol;
};

export const formatCurrency = (amount, currencyCode = DEFAULT_CURRENCY) => {
  if (amount === undefined || amount === null || isNaN(amount)) return `${getCurrencySymbol(currencyCode)}0.00`;
  
  const config = CURRENCIES[currencyCode] || CURRENCIES.INR;
  try {
    const formatted = new Intl.NumberFormat(config.locale, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount);
    return `${config.symbol}${formatted}`;
  } catch {
    return `${config.symbol}${Number(amount).toFixed(2)}`;
  }
};

export const formatDateRelative = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  const now = new Date();
  const diffTime = now - date;
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays} days ago`;
  
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
  });
};
