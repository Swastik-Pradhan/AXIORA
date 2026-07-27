import { useState, useRef, useEffect } from 'react';
import { MdFileDownload, MdExpandMore, MdDescription, MdSelectAll, MdFilterAlt, MdDateRange } from 'react-icons/md';
import api from '../api/axios';
import toast from 'react-hot-toast';

const buildCSV = (expenses) => {
  const headers = ['Date', 'Category', 'Amount', 'Notes'];
  return [
    headers.join(','),
    ...expenses.map(e => [
      new Date(e.date).toLocaleDateString(),
      `"${e.category}"`,
      e.amount,
      `"${(e.notes || '').replace(/"/g, '""')}"`
    ].join(','))
  ].join('\n');
};

const downloadBlob = (csvContent, filename) => {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(link.href);
};

const ExportDropdown = ({ currentPageExpenses, filters }) => {
  const [open, setOpen] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [exportStart, setExportStart] = useState('');
  const [exportEnd, setExportEnd] = useState('');
  const [loading, setLoading] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) { setOpen(false); setShowDatePicker(false); } };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const exportCurrentPage = () => {
    if (!currentPageExpenses.length) return toast.error('No data on this page');
    downloadBlob(buildCSV(currentPageExpenses), `axiora-page-${new Date().toISOString().split('T')[0]}.csv`);
    toast.success('Current page exported');
    setOpen(false);
  };

  const fetchAndExport = async (queryParams, filename, label) => {
    setLoading(true);
    try {
      const params = new URLSearchParams(queryParams).toString();
      const res = await api.get(`/expenses/export?${params}`);
      if (!res.expenses?.length) return toast.error('No data found');
      downloadBlob(buildCSV(res.expenses), filename);
      toast.success(`${label} exported (${res.expenses.length} records)`);
      setOpen(false);
      setShowDatePicker(false);
    } catch { toast.error('Export failed'); }
    finally { setLoading(false); }
  };

  const exportAll = () => fetchAndExport({}, `axiora-all-${new Date().toISOString().split('T')[0]}.csv`, 'All expenses');

  const exportFiltered = () => {
    const q = {};
    if (filters.search) q.search = filters.search;
    if (filters.category && filters.category !== 'All Categories') q.category = filters.category;
    if (filters.startDate) q.startDate = filters.startDate;
    if (filters.endDate) q.endDate = filters.endDate;
    fetchAndExport(q, `axiora-filtered-${new Date().toISOString().split('T')[0]}.csv`, 'Filtered results');
  };

  const exportDateRange = () => {
    if (!exportStart || !exportEnd) return toast.error('Pick both dates');
    if (new Date(exportStart) > new Date(exportEnd)) return toast.error('Start must be before end');
    fetchAndExport(
      { startDate: new Date(exportStart).toISOString(), endDate: new Date(exportEnd + 'T23:59:59').toISOString() },
      `axiora-${exportStart}-to-${exportEnd}.csv`,
      'Date range'
    );
  };

  const options = [
    { label: 'Current Page', desc: 'Only visible rows', icon: <MdDescription className="w-4 h-4" />, onClick: exportCurrentPage },
    { label: 'All Expenses', desc: 'Complete account data', icon: <MdSelectAll className="w-4 h-4" />, onClick: exportAll },
    { label: 'Filtered Results', desc: 'Matching current filters', icon: <MdFilterAlt className="w-4 h-4" />, onClick: exportFiltered },
    { label: 'Custom Date Range', desc: 'Pick start & end dates', icon: <MdDateRange className="w-4 h-4" />, onClick: () => setShowDatePicker(!showDatePicker) },
  ];

  return (
    <div className="relative" ref={ref}>
      <button onClick={() => { setOpen(!open); setShowDatePicker(false); }}
        className="btn bg-slate-200 hover:bg-slate-300 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-200 gap-1"
        disabled={loading}>
        {loading
          ? <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-current" />
          : <MdFileDownload className="w-5 h-5" />}
        <span className="hidden md:block">Export</span>
        <MdExpandMore className={`w-4 h-4 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-72 bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border rounded-xl shadow-xl z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="px-4 py-3 border-b border-slate-100 dark:border-dark-border">
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Export as CSV</p>
          </div>
          {options.map((opt) => (
            <button key={opt.label} onClick={opt.onClick}
              className="w-full flex items-start gap-3 px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors text-left">
              <span className="mt-0.5 text-primary-600 dark:text-primary-400">{opt.icon}</span>
              <div>
                <p className="text-sm font-medium text-slate-800 dark:text-slate-200">{opt.label}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">{opt.desc}</p>
              </div>
            </button>
          ))}

          {showDatePicker && (
            <div className="px-4 py-3 border-t border-slate-100 dark:border-dark-border space-y-2">
              <div className="flex gap-2">
                <input type="date" value={exportStart} onChange={e => setExportStart(e.target.value)} className="input text-xs py-1" />
                <input type="date" value={exportEnd} onChange={e => setExportEnd(e.target.value)} className="input text-xs py-1" />
              </div>
              <button onClick={exportDateRange} className="btn btn-primary w-full text-sm py-1.5" disabled={loading}>
                {loading ? 'Exporting...' : 'Download Range'}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ExportDropdown;
