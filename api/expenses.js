import connectDB from './_lib/db.js';
import Expense from './_lib/models/Expense.js';
import { withAuth } from './_lib/auth.js';

async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    await connectDB();

    const { date, startDate, endDate, category, page = 1, limit = 50 } = req.query;
    const filter = { userId: req.userId };

    if (date) {
      const d = new Date(date);
      const start = new Date(d.getFullYear(), d.getMonth(), d.getDate());
      const end = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1);
      filter.date = { $gte: start, $lt: end };
    } else if (startDate && endDate) {
      filter.date = { $gte: new Date(startDate), $lte: new Date(endDate) };
    }

    if (category) {
      filter.category = category;
    }

    const skip = (Number(page) - 1) * Number(limit);

    const [expenses, total] = await Promise.all([
      Expense.find(filter).sort({ date: -1, createdAt: -1 }).skip(skip).limit(Number(limit)).lean(),
      Expense.countDocuments(filter),
    ]);

    return res.status(200).json({ expenses, total, page: Number(page), limit: Number(limit) });
  } catch (error) {
    console.error('Get expenses error:', error);
    return res.status(500).json({ error: 'Internal server error.' });
  }
}

export default withAuth(handler);
