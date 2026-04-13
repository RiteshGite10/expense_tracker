import connectDB from '../_lib/db.js';
import Expense from '../_lib/models/Expense.js';
import { withAuth } from '../_lib/auth.js';

async function handler(req, res) {
  const { id } = req.query;

  if (!id) {
    return res.status(400).json({ error: 'Expense ID is required.' });
  }

  await connectDB();

  // DELETE — remove an expense
  if (req.method === 'DELETE') {
    try {
      const expense = await Expense.findOneAndDelete({
        _id: id,
        userId: req.userId,
      });

      if (!expense) {
        return res.status(404).json({ error: 'Expense not found.' });
      }

      return res.status(200).json({ message: 'Expense deleted successfully.' });
    } catch (error) {
      console.error('Delete expense error:', error);
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }

  // PUT — update an expense
  if (req.method === 'PUT') {
    try {
      const { amount, category, date, notes } = req.body;

      const updates = {};
      if (amount !== undefined) {
        if (Number(amount) <= 0) {
          return res.status(400).json({ error: 'Amount must be greater than 0.' });
        }
        updates.amount = Number(amount);
      }
      if (category !== undefined) {
        const validCategories = ['Food', 'Transport', 'Entertainment', 'Shopping', 'Bills', 'Health', 'Education', 'Other'];
        if (!validCategories.includes(category)) {
          return res.status(400).json({ error: 'Invalid category.' });
        }
        updates.category = category;
      }
      if (date !== undefined) {
        updates.date = new Date(date);
      }
      if (notes !== undefined) {
        updates.notes = notes;
      }

      if (Object.keys(updates).length === 0) {
        return res.status(400).json({ error: 'No fields to update.' });
      }

      const expense = await Expense.findOneAndUpdate(
        { _id: id, userId: req.userId },
        updates,
        { new: true, runValidators: true }
      );

      if (!expense) {
        return res.status(404).json({ error: 'Expense not found.' });
      }

      return res.status(200).json({ expense });
    } catch (error) {
      console.error('Update expense error:', error);
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}

export default withAuth(handler);
