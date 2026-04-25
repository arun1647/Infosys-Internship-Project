const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');

dotenv.config();

// Connect to database
connectDB();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/transactions', require('./routes/transactions'));
app.use('/api/forum', require('./routes/forum'));
app.use('/api/ai', require('./routes/ai'));
app.use('/api/ocr', require('./routes/ocr'));
app.use('/api/currency', require('./routes/currency'));

app.get('/', (req, res) => {
  res.send('BudgetWise API is running...');
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
