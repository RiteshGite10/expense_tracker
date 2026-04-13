import connectDB from './_lib/db.js';
import Expense from './_lib/models/Expense.js';
import Budget from './_lib/models/Budget.js';
import User from './_lib/models/User.js';
import { withAuth } from './_lib/auth.js';
import mongoose from 'mongoose';

async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    await connectDB();

    const userId = new mongoose.Types.ObjectId(req.userId);

    // Today's date range
    const today = new Date();
    const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const todayEnd = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);

    // This month range
    const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
    const monthEnd = new Date(today.getFullYear(), today.getMonth() + 1, 1);

    const [categoryTotals, dailyTotals, todayTotal, monthTotal, budget, user] = await Promise.all([
      // Category-wise totals for current month
      Expense.aggregate([
        { $match: { userId, date: { $gte: monthStart, $lt: monthEnd } } },
        { $group: { _id: '$category', total: { $sum: '$amount' }, count: { $sum: 1 } } },
        { $sort: { total: -1 } },
      ]),

      // Daily totals for last 30 days
      Expense.aggregate([
        { $match: { userId, date: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$date' } },
            total: { $sum: '$amount' },
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: -1 } },
      ]),

      // Today's total
      Expense.aggregate([
        { $match: { userId, date: { $gte: todayStart, $lt: todayEnd } } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]),

      // Month total
      Expense.aggregate([
        { $match: { userId, date: { $gte: monthStart, $lt: monthEnd } } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]),

      // Budget
      Budget.findOne({ userId: req.userId }).lean(),

      // User (for totalIncome)
      User.findById(req.userId).select('totalIncome').lean(),
    ]);

    const totalExpenses = monthTotal[0]?.total || 0;
    const totalIncome = user?.totalIncome || 0;

    return res.status(200).json({
      categoryTotals: categoryTotals.map((c) => ({
        category: c._id,
        total: c.total,
        count: c.count,
      })),
      dailyTotals: dailyTotals.map((d) => ({
        date: d._id,
        total: d.total,
        count: d.count,
      })),
      todaySpent: todayTotal[0]?.total || 0,
      monthTotal: totalExpenses,
      dailyLimit: budget?.dailyLimit || 0,
      totalIncome,
      balance: totalIncome - totalExpenses,
    });
  } catch (error) {
    console.error('Summary error:', error);
    return res.status(500).json({ error: 'Internal server error.' });
  }
}

export default withAuth(handler);
