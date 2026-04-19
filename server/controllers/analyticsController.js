const mongoose = require('mongoose');
const Expense = require('../models/Expense');

// @desc    Monthly spending trends (last 12 months)
// @route   GET /api/analytics/monthly
const getMonthlyTrends = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const twelveMonthsAgo = new Date();
    twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - 11);
    twelveMonthsAgo.setDate(1);
    twelveMonthsAgo.setHours(0, 0, 0, 0);

    const trends = await Expense.aggregate([
      {
        $match: {
          user: userId,
          date: { $gte: twelveMonthsAgo }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$date' },
            month: { $month: '$date' }
          },
          total: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      },
      {
        $sort: { '_id.year': 1, '_id.month': 1 }
      },
      {
        $project: {
          _id: 0,
          year: '$_id.year',
          month: '$_id.month',
          total: { $round: ['$total', 2] },
          count: 1
        }
      }
    ]);

    res.json({ trends });
  } catch (error) {
    next(error);
  }
};

// @desc    Category-wise breakdown (current month or specified)
// @route   GET /api/analytics/categories?month=X&year=Y
const getCategoryBreakdown = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const month = Number(req.query.month) || new Date().getMonth() + 1;
    const year = Number(req.query.year) || new Date().getFullYear();

    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0, 23, 59, 59);

    const breakdown = await Expense.aggregate([
      {
        $match: {
          user: userId,
          date: { $gte: startDate, $lte: endDate }
        }
      },
      {
        $group: {
          _id: '$category',
          total: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      },
      {
        $sort: { total: -1 }
      },
      {
        $project: {
          _id: 0,
          category: '$_id',
          total: { $round: ['$total', 2] },
          count: 1
        }
      }
    ]);

    res.json({ breakdown, month, year });
  } catch (error) {
    next(error);
  }
};

// @desc    Summary stats (current month)
// @route   GET /api/analytics/summary
const getSummary = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);

    // Previous month for comparison
    const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59);

    const [currentMonth, lastMonth, today] = await Promise.all([
      Expense.aggregate([
        { $match: { user: userId, date: { $gte: startOfMonth, $lte: endOfMonth } } },
        { $group: { _id: null, total: { $sum: '$amount' }, count: { $sum: 1 }, avg: { $avg: '$amount' } } }
      ]),
      Expense.aggregate([
        { $match: { user: userId, date: { $gte: startOfLastMonth, $lte: endOfLastMonth } } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ]),
      Expense.aggregate([
        { $match: { user: userId, date: { $gte: new Date(now.toISOString().split('T')[0]) } } },
        { $group: { _id: null, total: { $sum: '$amount' }, count: { $sum: 1 } } }
      ])
    ]);

    const currentTotal = currentMonth[0]?.total || 0;
    const lastTotal = lastMonth[0]?.total || 0;
    const changePercent = lastTotal > 0 ? Math.round(((currentTotal - lastTotal) / lastTotal) * 100) : 0;

    res.json({
      currentMonth: {
        total: Math.round(currentTotal * 100) / 100,
        count: currentMonth[0]?.count || 0,
        average: Math.round((currentMonth[0]?.avg || 0) * 100) / 100
      },
      lastMonth: {
        total: Math.round(lastTotal * 100) / 100
      },
      today: {
        total: Math.round((today[0]?.total || 0) * 100) / 100,
        count: today[0]?.count || 0
      },
      changePercent
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getMonthlyTrends, getCategoryBreakdown, getSummary };
