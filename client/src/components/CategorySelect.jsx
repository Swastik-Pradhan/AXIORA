import { useState, useRef, useEffect } from 'react';
import { MdExpandMore, MdCheck } from 'react-icons/md';
import { getCategoryConfig } from '../utils/categories';

const CategorySelect = ({ value, onChange, categories, name = 'category', required = false }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleSelect = (cat) => { onChange({ target: { name, value: cat } }); setOpen(false); };
  const cfg = value ? getCategoryConfig(value) : null;

  return (
    <div className="relative" ref={ref}>
      {required && <input type="hidden" name={name} value={value} required />}
      <button type="button" onClick={() => setOpen(!open)}
        className="input w-full flex items-center justify-between text-left gap-2">
        <span className="flex items-center gap-2">
          {cfg && <span>{cfg.emoji}</span>}
          <span className={value ? 'text-slate-800 dark:text-white' : 'text-slate-400'}>{value || 'Select category'}</span>
        </span>
        <MdExpandMore className={`w-5 h-5 text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="absolute left-0 right-0 mt-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-xl shadow-xl z-[60] max-h-52 overflow-y-auto animate-slide-down">
          {categories.map((cat) => {
            const c = getCategoryConfig(cat);
            return (
              <button key={cat} type="button" onClick={() => handleSelect(cat)}
                className={`w-full text-left px-4 py-2.5 text-sm flex items-center gap-2 transition-colors hover:bg-slate-50 dark:hover:bg-slate-700/50 ${
                  value === cat ? 'bg-primary-50/50 dark:bg-primary-900/10 font-medium' : 'text-slate-700 dark:text-slate-200'
                }`}>
                <span className="text-base">{c.emoji}</span>
                <span className="flex-1">{cat}</span>
                {value === cat && <MdCheck className="w-4 h-4 text-primary-500" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default CategorySelect;
