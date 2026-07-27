const { body, query, validationResult } = require('express-validator');
const Expense = require('../models/Expense');

const expenseValidation = [
  body('amount').isFloat({ min: 0.01 }).withMessage('Amount must be greater than 0'),
  body('category').trim().notEmpty().withMessage('Category is required'),
  body('date').isISO8601().withMessage('Valid date is required')
];

// Build a reusable filter object from query params
const buildFilter = (userId, queryParams) => {
  const { category, startDate, endDate, search } = queryParams;
  const filter = { user: userId };

  if (category) filter.category = category;
  if (startDate || endDate) {
    filter.date = {};
    if (startDate) filter.date.$gte = new Date(startDate);
    if (endDate) filter.date.$lte = new Date(endDate);
  }
  if (search) {
    const searchConditions = [
      { notes: { $regex: search, $options: 'i' } },
      { category: { $regex: search, $options: 'i' } }
    ];
    // If search is a number, also search by amount
    const numSearch = parseFloat(search);
    if (!isNaN(numSearch)) {
      searchConditions.push({ amount: numSearch });
    }
    filter.$or = searchConditions;
  }

  return filter;
};

// @desc    Get all expenses for user (with filters + pagination)
// @route   GET /api/expenses
const getExpenses = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, sort = '-date' } = req.query;
    const filter = buildFilter(req.user._id, req.query);

    const total = await Expense.countDocuments(filter);
    const expenses = await Expense.find(filter)
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({
      expenses,
      pagination: {
        total,
        page: Number(page),
        pages: Math.ceil(total / limit),
        limit: Number(limit)
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Export all expenses matching filters (NO pagination)
// @route   GET /api/expenses/export
const exportExpenses = async (req, res, next) => {
  try {
    const { sort = '-date' } = req.query;
    const filter = buildFilter(req.user._id, req.query);

    const expenses = await Expense.find(filter).sort(sort);

    res.json({
      expenses,
      total: expenses.length
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create expense
// @route   POST /api/expenses
const createExpense = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg });
    }

    const expense = await Expense.create({
      ...req.body,
      user: req.user._id
    });
    res.status(201).json(expense);
  } catch (error) {
    next(error);
  }
};

// @desc    Update expense
// @route   PUT /api/expenses/:id
const updateExpense = async (req, res, next) => {
  try {
    const expense = await Expense.findOne({ _id: req.params.id, user: req.user._id });
    if (!expense) {
      return res.status(404).json({ message: 'Expense not found' });
    }

    const updated = await Expense.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });
    res.json(updated);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete expense
// @route   DELETE /api/expenses/:id
const deleteExpense = async (req, res, next) => {
  try {
    const expense = await Expense.findOne({ _id: req.params.id, user: req.user._id });
    if (!expense) {
      return res.status(404).json({ message: 'Expense not found' });
    }

    await expense.deleteOne();
    res.json({ message: 'Expense deleted' });
  } catch (error) {
    next(error);
  }
};

// @desc    Bulk delete expenses
// @route   POST /api/expenses/bulk-delete
const bulkDeleteExpenses = async (req, res, next) => {
  try {
    const { ids } = req.body;
    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({ message: 'No expense IDs provided' });
    }

    const result = await Expense.deleteMany({
      _id: { $in: ids },
      user: req.user._id
    });

    res.json({ 
      message: `${result.deletedCount} expense(s) deleted`,
      deletedCount: result.deletedCount 
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get categories list
// @route   GET /api/expenses/categories
const getCategories = (req, res) => {
  res.json({ categories: Expense.CATEGORIES || require('../models/Expense').CATEGORIES });
};

module.exports = { 
  getExpenses, 
  exportExpenses,
  createExpense, 
  updateExpense, 
  deleteExpense, 
  bulkDeleteExpenses,
  getCategories, 
  expenseValidation 
};
