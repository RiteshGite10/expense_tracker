import connectDB from './_lib/db.js';
import Expense from './_lib/models/Expense.js';
import { withAuth } from './_lib/auth.js';
import { GoogleGenerativeAI } from '@google/generative-ai';
import mongoose from 'mongoose';

async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({ error: 'Gemini API key not configured.' });
    }

    await connectDB();

    const userId = new mongoose.Types.ObjectId(req.userId);
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

    const [categoryData, dailyData, recentExpenses] = await Promise.all([
      Expense.aggregate([
        { $match: { userId, date: { $gte: thirtyDaysAgo } } },
        { $group: { _id: '$category', total: { $sum: '$amount' }, count: { $sum: 1 }, avg: { $avg: '$amount' } } },
        { $sort: { total: -1 } },
      ]),
      Expense.aggregate([
        { $match: { userId, date: { $gte: thirtyDaysAgo } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$date' } },
            total: { $sum: '$amount' },
          },
        },
        { $sort: { _id: -1 } },
      ]),
      Expense.find({ userId: req.userId, date: { $gte: thirtyDaysAgo } })
        .sort({ date: -1 })
        .limit(20)
        .lean(),
    ]);

    const totalSpent = categoryData.reduce((sum, c) => sum + c.total, 0);
    const avgDaily = dailyData.length > 0 ? totalSpent / dailyData.length : 0;

    const prompt = `You are a personal finance advisor analyzing spending data for the last 30 days (all amounts in Indian Rupees ₹).

SPENDING SUMMARY:
- Total spent: ₹${totalSpent.toFixed(2)}
- Average daily spend: ₹${avgDaily.toFixed(2)}
- Active spending days: ${dailyData.length} out of 30

CATEGORY BREAKDOWN:
${categoryData.map((c) => `- ${c._id}: ₹${c.total.toFixed(2)} (${c.count} transactions, avg ₹${c.avg.toFixed(2)})`).join('\n')}

RECENT TRANSACTIONS:
${recentExpenses.slice(0, 10).map((e) => `- ${e.category}: ₹${e.amount} on ${new Date(e.date).toLocaleDateString('en-IN')} ${e.notes ? `(${e.notes})` : ''}`).join('\n')}

Please provide:
1. **Spending Overview** - Brief summary of spending habits
2. **Overspending Alerts** - Categories where spending seems high
3. **Savings Tips** - Specific, actionable tips to reduce expenses
4. **Category Analysis** - Detailed breakdown with insights
5. **Weekly Pattern** - Any patterns noticed in spending behavior

Keep the tone friendly but direct. Use ₹ for all amounts. Format with markdown headers and bullet points.`;

    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });
    const result = await model.generateContent(prompt);
    const response = result.response;
    const text = response.text();

    return res.status(200).json({ insights: text, totalSpent, avgDaily, categories: categoryData.length });
  } catch (error) {
    console.error('Insights error:', error);
    return res.status(500).json({ error: 'Failed to generate insights. Please try again.' });
  }
}

export default withAuth(handler);
