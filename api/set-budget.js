import connectDB from './_lib/db.js';
import Budget from './_lib/models/Budget.js';
import { withAuth } from './_lib/auth.js';

async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    await connectDB();

    const { dailyLimit } = req.body;

    if (dailyLimit === undefined || dailyLimit === null || Number(dailyLimit) < 0) {
      return res.status(400).json({ error: 'Daily limit must be a non-negative number.' });
    }

    const budget = await Budget.findOneAndUpdate(
      { userId: req.userId },
      { dailyLimit: Number(dailyLimit), updatedAt: new Date() },
      { upsert: true, new: true, runValidators: true }
    );

    return res.status(200).json({ budget });
  } catch (error) {
    console.error('Set budget error:', error);
    return res.status(500).json({ error: 'Internal server error.' });
  }
}

export default withAuth(handler);
