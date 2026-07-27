const router = require('express').Router();
const { protect } = require('../middleware/authMiddleware');
const { 
  getExpenses, 
  exportExpenses,
  createExpense, 
  updateExpense, 
  deleteExpense, 
  bulkDeleteExpenses,
  getCategories, 
  expenseValidation 
} = require('../controllers/expenseController');

router.use(protect);

router.get('/categories', getCategories);
router.get('/export', exportExpenses);
router.post('/bulk-delete', bulkDeleteExpenses);

router.route('/')
  .get(getExpenses)
  .post(expenseValidation, createExpense);

router.route('/:id')
  .put(expenseValidation, updateExpense)
  .delete(deleteExpense);

module.exports = router;
