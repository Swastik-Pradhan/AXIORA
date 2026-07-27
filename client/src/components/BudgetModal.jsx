import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MdClose } from 'react-icons/md';
import api from '../api/axios';
import toast from 'react-hot-toast';
import CategorySelect from './CategorySelect';
import { CATEGORIES } from '../utils/categories';

const BudgetModal = ({ isOpen, onClose, onSaved, budget = null, month, year }) => {
  const [formData, setFormData] = useState({
    category: 'Food & Dining',
    limit: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (budget) {
      setFormData({
        category: budget.category,
        limit: budget.limit
      });
    } else {
      setFormData({
        category: 'Food & Dining',
        limit: ''
      });
    }
  }, [budget, isOpen]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await api.post('/budgets', {
        category: formData.category,
        limit: parseFloat(formData.limit),
        month,
        year
      });
      toast.success('Budget saved');
      onSaved();
      onClose();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ duration: 0.2 }}
          className="bg-white dark:bg-dark-card w-full max-w-md rounded-2xl shadow-xl flex flex-col max-h-[90vh]"
        >
          <div className="flex items-center justify-between p-4 border-b border-slate-200 dark:border-dark-border">
            <h2 className="text-xl font-bold text-slate-800 dark:text-white">
              {budget ? 'Edit Budget' : 'Set Budget'}
            </h2>
            <button
              onClick={onClose}
              className="p-1 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 rounded-lg transition-colors"
            >
              <MdClose className="w-6 h-6" />
            </button>
          </div>

          <div className="p-6 overflow-y-auto flex-1 min-h-0">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Category
                </label>
                {budget ? (
                  <input
                    type="text"
                    disabled
                    value={formData.category}
                    className="input bg-slate-100 dark:bg-slate-800 opacity-70 cursor-not-allowed"
                  />
                ) : (
                  <CategorySelect
                    name="category"
                    required
                    value={formData.category}
                    onChange={handleChange}
                    categories={CATEGORIES}
                  />
                )}
                {!!budget && (
                  <p className="text-xs text-slate-500 mt-1">Delete budget to change category</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Monthly Limit
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500 dark:text-slate-400">₹</span>
                  <input
                    type="number"
                    name="limit"
                    step="1"
                    min="1"
                    required
                    value={formData.limit}
                    onChange={handleChange}
                    className="input pl-8"
                    placeholder="5000"
                  />
                </div>
              </div>

              <div className="pt-4 flex gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="btn btn-secondary flex-1"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn btn-primary flex-1"
                >
                  {isSubmitting ? 'Saving...' : 'Save Limit'}
                </button>
              </div>
            </form>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default BudgetModal;
