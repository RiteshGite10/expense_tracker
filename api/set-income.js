import connectDB from './_lib/db.js';
import User from './_lib/models/User.js';
import { withAuth } from './_lib/auth.js';

async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    await connectDB();

    const { totalIncome } = req.body;

    if (totalIncome === undefined || totalIncome === null || Number(totalIncome) < 0) {
      return res.status(400).json({ error: 'Income must be a non-negative number.' });
    }

    const user = await User.findByIdAndUpdate(
      req.userId,
      { totalIncome: Number(totalIncome) },
      { new: true, runValidators: true }
    ).select('-password');

    return res.status(200).json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        totalIncome: user.totalIncome,
      },
    });
  } catch (error) {
    console.error('Set income error:', error);
    return res.status(500).json({ error: 'Internal server error.' });
  }
}

export default withAuth(handler);
