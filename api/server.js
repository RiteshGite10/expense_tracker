import express from 'express';
import loginHandler from './auth/login.js';
import registerHandler from './auth/register.js';
import addExpenseHandler from './add-expense.js';
import expensesHandler from './expenses.js';
import expenseByIdHandler from './expense/[id].js';
import meHandler from './me.js';
import summaryHandler from './summary.js';
import insightsHandler from './insights.js';
import setBudgetHandler from './set-budget.js';
import setIncomeHandler from './set-income.js';

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});
app.use(express.json());

// Mock request/response adapters to convert Express to Vercel handler format
const adaptHandler = (handler) => {
  return async (req, res) => {
    try {
      await handler(req, res);
    } catch (error) {
      console.error('Handler error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };
};

// Routes
app.post('/api/auth/login', adaptHandler(loginHandler));
app.post('/api/auth/register', adaptHandler(registerHandler));
app.get('/api/me', adaptHandler(meHandler));
app.post('/api/add-expense', adaptHandler(addExpenseHandler));
app.get('/api/expenses', adaptHandler(expensesHandler));
app.get('/api/expense/:id', adaptHandler(expenseByIdHandler));
app.get('/api/summary', adaptHandler(summaryHandler));
app.get('/api/insights', adaptHandler(insightsHandler));
app.post('/api/set-budget', adaptHandler(setBudgetHandler));
app.post('/api/set-income', adaptHandler(setIncomeHandler));

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`API endpoints available at http://localhost:${PORT}/api/*`);
});
