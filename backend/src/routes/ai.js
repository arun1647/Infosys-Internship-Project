const express = require('express');
const { protect } = require('../middleware/auth');
const Transaction = require('../models/Transaction');

const router = express.Router();

// Mocked AI analytical engine
const generateAITips = (transactions) => {
  const tips = [];
  
  // Calculate total expense over the last month
  const expenses = transactions.filter(t => t.type === 'expense');
  
  const categoryTotals = {};
  let totalExpense = 0;
  
  expenses.forEach(t => {
    categoryTotals[t.category] = (categoryTotals[t.category] || 0) + t.amount;
    totalExpense += t.amount;
  });
  
  if (categoryTotals['Food'] > totalExpense * 0.4) {
    tips.push({
      type: 'warning',
      message: 'You are spending more than 40% of your outgoings on Food. Consider bulk cooking or meal prepping.'
    });
  }

  if (categoryTotals['Shopping'] > 300) {
    tips.push({
      type: 'alert',
      message: 'High shopping expenses detected. We recommend enforcing a 48-hour cooldown period before non-essential purchases.'
    });
  }

  if (Object.keys(categoryTotals).length > 0 && totalExpense < 1000) {
    tips.push({
      type: 'success',
      message: 'Great job keeping expenses low this month! Consider moving your surplus into a high-yield savings account.'
    });
  }

  if (tips.length === 0) {
    tips.push({
      type: 'info',
      message: 'Your spending looks highly regulated. Keep maintaining this consistency.'
    });
  }

  return tips;
};

// @desc    Get AI Insights based on user behavior
// @route   GET /api/ai/insights
// @access  Private
router.get('/insights', protect, async (req, res) => {
  try {
    const thirtyDaysAgo = new Date(new Date().setDate(new Date().getDate() - 30));
    const transactions = await Transaction.find({
      user: req.user.id,
      date: { $gte: thirtyDaysAgo }
    });

    const aiInsights = generateAITips(transactions);

    res.status(200).json({
      success: true,
      data: {
        analyzedTransactionsCount: transactions.length,
        insights: aiInsights
      }
    });

  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// @desc    Machine Learning Model: Predict Next Month Expenses (Linear Regression)
// @route   GET /api/ai/predict
// @access  Private
router.get('/predict', protect, async (req, res) => {
  try {
    // Fetch last 6 months of expenses for the training dataset
    const halfYearAgo = new Date(new Date().setMonth(new Date().getMonth() - 6));
    const expenses = await Transaction.find({
      user: req.user.id,
      type: 'expense',
      date: { $gte: halfYearAgo }
    }).sort('date');

    // Group expenses by month
    const monthlyData = {};
    expenses.forEach(t => {
      const monthKey = t.date.toISOString().slice(0, 7); // e.g. "2023-11"
      monthlyData[monthKey] = (monthlyData[monthKey] || 0) + t.amount;
    });

    const months = Object.keys(monthlyData).sort();
    
    // Fallback if not enough data
    if (months.length < 2) {
      return res.status(200).json({ 
        success: true, 
        message: 'Insufficient historical data for ML prediction. Need at least 2 months.',
        data: null 
      });
    }

    // Prepare arrays for Linear Regression: y = mx + b
    let sumX = 0, sumY = 0, sumXY = 0, sumX2 = 0;
    const n = months.length;

    months.forEach((month, idx) => {
      const x = idx + 1; // Month index (1, 2, 3...)
      const y = monthlyData[month]; // Total expense
      sumX += x;
      sumY += y;
      sumXY += x * y;
      sumX2 += x * x;
    });

    // Calculate slope (m) and intercept (b)
    const m = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
    const b = (sumY - m * sumX) / n;

    // Predict for the next month (n + 1)
    const nextMonthX = n + 1;
    let predictedAmount = (m * nextMonthX + b).toFixed(2);
    
    // Prevent negative predictions
    if (predictedAmount < 0) predictedAmount = 0;
    
    // Build forecasting dataset for UI
    const forecastDataset = months.map((month, idx) => ({
      month,
      actual: monthlyData[month],
      trend: parseFloat((m * (idx + 1) + b).toFixed(2))
    }));
    
    // Add predicted future month
    const futureDate = new Date();
    futureDate.setMonth(futureDate.getMonth() + 1);
    const futureMonthStr = futureDate.toISOString().slice(0, 7);
    
    forecastDataset.push({
      month: futureMonthStr + ' (Predicted)',
      actual: null,
      trend: parseFloat(predictedAmount)
    });

    res.status(200).json({ 
      success: true, 
      data: {
        prediction: parseFloat(predictedAmount),
        trajectory: m > 0 ? 'increasing' : 'decreasing',
        confidence: 'Based on Linear Regression Model',
        dataset: forecastDataset
      } 
    });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// @desc    AI Chatbot for financial advice and pattern analysis
// @route   POST /api/ai/chat
// @access  Private
router.post('/chat', protect, async (req, res) => {
  try {
    const { message } = req.body;
    const lowerMsg = message.toLowerCase();
    let reply = "I'm a basic AI. I didn't quite catch that. Could you ask about 'budget', 'spending', or 'investing'?";

    // Determine intent
    if (lowerMsg.includes('spending') || lowerMsg.includes('pattern') || lowerMsg.includes('analysis') || lowerMsg.includes('how am i doing')) {
      // Analyze actual patterns
      const thirtyDaysAgo = new Date(new Date().setDate(new Date().getDate() - 30));
      const transactions = await Transaction.find({
        user: req.user.id,
        date: { $gte: thirtyDaysAgo }
      });

      if (transactions.length === 0) {
         reply = "You don't have any recent transactions in the last 30 days for me to analyze. Start logging your expenses!";
      } else {
         const expenses = transactions.filter(t => t.type === 'expense');
         let maxCategory = { name: '', amount: 0 };
         const categoryTotals = {};
         
         expenses.forEach(t => {
           categoryTotals[t.category] = (categoryTotals[t.category] || 0) + t.amount;
           if (categoryTotals[t.category] > maxCategory.amount) {
             maxCategory = { name: t.category, amount: categoryTotals[t.category] };
           }
         });

         reply = `Based on your recent transactions, your highest spending category is ${maxCategory.name} at $${maxCategory.amount}. I recommend reviewing your ${maxCategory.name} subscriptions or daily habits to increase your savings rate!`;
      }
    } else if (lowerMsg.includes('budget')) {
      reply = "To maintain a good budget based on average algorithms, follow the 50/30/20 rule: 50% for Needs, 30% for Wants, and 20% for Savings.";
    } else if (lowerMsg.includes('saving') || lowerMsg.includes('save')) {
      reply = "Start by building an emergency fund covering 3-6 months of expenses, keeping it in a high-yield savings account.";
    } else if (lowerMsg.includes('invest')) {
      reply = "For beginner investing, consider low-cost S&P 500 index funds. They offer broad diversification and historical growth.";
    } else if (lowerMsg.includes('hello') || lowerMsg.includes('hi')) {
      reply = "Hello! I am your BudgetWise AI Advisor. I can analyze your spending. Try asking 'What are my spending patterns?'";
    }

    res.status(200).json({ success: true, reply });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

module.exports = router;
