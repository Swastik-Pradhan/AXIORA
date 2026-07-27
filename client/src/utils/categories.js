const CATEGORY_CONFIG = {
  'Food & Dining':       { emoji: '🍔', color: '#f97316', bg: 'bg-orange-100 dark:bg-orange-900/20', text: 'text-orange-700 dark:text-orange-300', border: 'border-orange-200 dark:border-orange-800/50' },
  'Transportation':      { emoji: '🚗', color: '#3b82f6', bg: 'bg-blue-100 dark:bg-blue-900/20', text: 'text-blue-700 dark:text-blue-300', border: 'border-blue-200 dark:border-blue-800/50' },
  'Shopping':            { emoji: '🛍️', color: '#a855f7', bg: 'bg-purple-100 dark:bg-purple-900/20', text: 'text-purple-700 dark:text-purple-300', border: 'border-purple-200 dark:border-purple-800/50' },
  'Entertainment':       { emoji: '🎬', color: '#ec4899', bg: 'bg-pink-100 dark:bg-pink-900/20', text: 'text-pink-700 dark:text-pink-300', border: 'border-pink-200 dark:border-pink-800/50' },
  'Bills & Utilities':   { emoji: '💡', color: '#eab308', bg: 'bg-yellow-100 dark:bg-yellow-900/20', text: 'text-yellow-700 dark:text-yellow-300', border: 'border-yellow-200 dark:border-yellow-800/50' },
  'Healthcare':          { emoji: '🏥', color: '#ef4444', bg: 'bg-red-100 dark:bg-red-900/20', text: 'text-red-700 dark:text-red-300', border: 'border-red-200 dark:border-red-800/50' },
  'Education':           { emoji: '📚', color: '#6366f1', bg: 'bg-indigo-100 dark:bg-indigo-900/20', text: 'text-indigo-700 dark:text-indigo-300', border: 'border-indigo-200 dark:border-indigo-800/50' },
  'Travel':              { emoji: '✈️', color: '#0ea5e9', bg: 'bg-sky-100 dark:bg-sky-900/20', text: 'text-sky-700 dark:text-sky-300', border: 'border-sky-200 dark:border-sky-800/50' },
  'Groceries':           { emoji: '🛒', color: '#22c55e', bg: 'bg-green-100 dark:bg-green-900/20', text: 'text-green-700 dark:text-green-300', border: 'border-green-200 dark:border-green-800/50' },
  'Rent':                { emoji: '🏠', color: '#64748b', bg: 'bg-slate-100 dark:bg-slate-700/30', text: 'text-slate-700 dark:text-slate-300', border: 'border-slate-200 dark:border-slate-600/50' },
  'Insurance':           { emoji: '🛡️', color: '#14b8a6', bg: 'bg-teal-100 dark:bg-teal-900/20', text: 'text-teal-700 dark:text-teal-300', border: 'border-teal-200 dark:border-teal-800/50' },
  'Savings':             { emoji: '🏦', color: '#059669', bg: 'bg-emerald-100 dark:bg-emerald-900/20', text: 'text-emerald-700 dark:text-emerald-300', border: 'border-emerald-200 dark:border-emerald-800/50' },
  'Investments':         { emoji: '📈', color: '#16a34a', bg: 'bg-green-100 dark:bg-green-900/20', text: 'text-green-700 dark:text-green-300', border: 'border-green-200 dark:border-green-800/50' },
  'Personal Care':       { emoji: '💆', color: '#d946ef', bg: 'bg-fuchsia-100 dark:bg-fuchsia-900/20', text: 'text-fuchsia-700 dark:text-fuchsia-300', border: 'border-fuchsia-200 dark:border-fuchsia-800/50' },
  'Gifts & Donations':   { emoji: '🎁', color: '#f43f5e', bg: 'bg-rose-100 dark:bg-rose-900/20', text: 'text-rose-700 dark:text-rose-300', border: 'border-rose-200 dark:border-rose-800/50' },
  'Other':               { emoji: '📌', color: '#78716c', bg: 'bg-stone-100 dark:bg-stone-800/20', text: 'text-stone-700 dark:text-stone-300', border: 'border-stone-200 dark:border-stone-700/50' },
};

export const CATEGORIES = Object.keys(CATEGORY_CONFIG);
export const getCategoryConfig = (cat) => CATEGORY_CONFIG[cat] || CATEGORY_CONFIG['Other'];
export default CATEGORY_CONFIG;
