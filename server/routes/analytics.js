const router = require('express').Router();
const { protect } = require('../middleware/authMiddleware');
const { getMonthlyTrends, getCategoryBreakdown, getSummary } = require('../controllers/analyticsController');

router.use(protect);

router.get('/monthly', getMonthlyTrends);
router.get('/categories', getCategoryBreakdown);
router.get('/summary', getSummary);

module.exports = router;
