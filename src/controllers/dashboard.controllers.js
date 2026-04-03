import FinancialRecord from '../models/financialRecord.model.js';

// GET /api/dashboard/summary — analyst, admin
export const getDashboardSummary = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const dateFilter = buildDateFilter(startDate, endDate);

    const [summary, categoryTotals, recentActivity] = await Promise.all([
      getIncomExpenseSummary(dateFilter),
      getCategoryTotals(dateFilter),
      getRecentActivity(),
    ]);

    const totalIncome = summary.find((s) => s._id === 'income')?.total || 0;
    const totalExpenses = summary.find((s) => s._id === 'expense')?.total || 0;

    return res.status(200).json({
      success: true,
      data: {
        totalIncome,
        totalExpenses,
        netBalance: totalIncome - totalExpenses,
        categoryTotals,
        recentActivity,
      },
    });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: 'Internal server error' });
  }
};

// GET /api/dashboard/trends — analyst, admin
export const getMonthlyTrends = async (req, res) => {
  try {
    const { year = new Date().getFullYear(), period = 'monthly' } = req.query;

    const groupBy =
      period === 'weekly'
        ? { year: { $year: '$date' }, week: { $week: '$date' } }
        : { year: { $year: '$date' }, month: { $month: '$date' } };

    const trends = await FinancialRecord.aggregate([
      {
        $match: {
          isDeleted: false,
          date: {
            $gte: new Date(`${year}-01-01`),
            $lte: new Date(`${year}-12-31`),
          },
        },
      },
      {
        $group: {
          _id: { ...groupBy, type: '$type' },
          total: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1, '_id.week': 1 } },
    ]);

    return res.status(200).json({ success: true, data: trends });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: 'Internal server error' });
  }
};

// GET /api/dashboard/category-breakdown — analyst, admin
export const getCategoryBreakdown = async (req, res) => {
  try {
    const { type, startDate, endDate } = req.query;
    const dateFilter = buildDateFilter(startDate, endDate);
    const matchFilter = { isDeleted: false, ...dateFilter };
    if (type) matchFilter.type = type;

    const breakdown = await FinancialRecord.aggregate([
      { $match: matchFilter },
      {
        $group: {
          _id: '$category',
          total: { $sum: '$amount' },
          count: { $sum: 1 },
          avgAmount: { $avg: '$amount' },
        },
      },
      { $sort: { total: -1 } },
    ]);

    return res.status(200).json({ success: true, data: breakdown });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: 'Internal server error' });
  }
};

// --- Helpers ---

function buildDateFilter(startDate, endDate) {
  const filter = {};
  if (startDate || endDate) {
    filter.date = {};
    if (startDate) filter.date.$gte = new Date(startDate);
    if (endDate) filter.date.$lte = new Date(endDate);
  }
  return filter;
}

async function getIncomExpenseSummary(dateFilter) {
  return FinancialRecord.aggregate([
    { $match: { isDeleted: false, ...dateFilter } },
    {
      $group: { _id: '$type', total: { $sum: '$amount' }, count: { $sum: 1 } },
    },
  ]);
}

async function getCategoryTotals(dateFilter) {
  return FinancialRecord.aggregate([
    { $match: { isDeleted: false, ...dateFilter } },
    {
      $group: {
        _id: { category: '$category', type: '$type' },
        total: { $sum: '$amount' },
        count: { $sum: 1 },
      },
    },
    { $sort: { total: -1 } },
  ]);
}

async function getRecentActivity() {
  return FinancialRecord.find({ isDeleted: false })
    .sort({ createdAt: -1 })
    .limit(10)
    .populate('user', 'name email')
    .select('amount type category date notes user createdAt');
}
