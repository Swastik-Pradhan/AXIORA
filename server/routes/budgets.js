const router = require('express').Router();
const { protect } = require('../middleware/authMiddleware');
const { getBudgets, upsertBudget, deleteBudget, budgetValidation } = require('../controllers/budgetController');

router.use(protect);

router.route('/')
  .get(getBudgets)
  .post(budgetValidation, upsertBudget);

router.route('/:id')
  .delete(deleteBudget);

module.exports = router;
