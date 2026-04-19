const router = require('express').Router();
const { protect } = require('../middleware/authMiddleware');
const { getExpenses, createExpense, updateExpense, deleteExpense, getCategories, expenseValidation } = require('../controllers/expenseController');

router.use(protect);

router.get('/categories', getCategories);
router.route('/')
  .get(getExpenses)
  .post(expenseValidation, createExpense);

router.route('/:id')
  .put(expenseValidation, updateExpense)
  .delete(deleteExpense);

module.exports = router;
