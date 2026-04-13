import mongoose from 'mongoose';

const budgetSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  dailyLimit: { type: Number, required: true, min: 0 },
  updatedAt: { type: Date, default: Date.now },
});

budgetSchema.index({ userId: 1 }, { unique: true });

export default mongoose.models.Budget || mongoose.model('Budget', budgetSchema);
