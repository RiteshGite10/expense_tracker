import connectDB from './_lib/db.js';
import Expense from './_lib/models/Expense.js';
import { withAuth } from './_lib/auth.js';

async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    await connectDB();

    const { amount, category, date, notes } = req.body;

    if (!amount || !category || !date) {
      return res.status(400).json({ error: 'Amount, category, and date are required.' });
    }

    const validCategories = ['Food', 'Transport', 'Entertainment', 'Shopping', 'Bills', 'Health', 'Education', 'Other'];
    if (!validCategories.includes(category)) {
      return res.status(400).json({ error: 'Invalid category.' });
    }

    if (Number(amount) <= 0) {
      return res.status(400).json({ error: 'Amount must be greater than 0.' });
    }

    const expense = await Expense.create({
      userId: req.userId,
      amount: Number(amount),
      category,
      date: new Date(date),
      notes: notes || '',
    });

    return res.status(201).json({ expense });
  } catch (error) {
    console.error('Add expense error:', error);
    return res.status(500).json({ error: 'Internal server error.' });
  }
}

export default withAuth(handler);
