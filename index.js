const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(express.json());
app.use(cors());

// MongoDB Connection
const MONGODB_URI = process.env.MONGODB_URI;
mongoose.connect(MONGODB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
})
    .then(() => console.log('Connected to MongoDB Atlas'))
    .catch(err => console.error('Error connecting to MongoDB Atlas:', err));

// Schemas
const expenseSchema = new mongoose.Schema({
    amount: Number,
    category: String,
    date: { type: Date, default: Date.now },
    note: String,
});

const incomeSchema = new mongoose.Schema({
    amount: Number,
    source: String,
    date: { type: Date, default: Date.now },
    note: String,
});

const Expense = mongoose.model('Expense', expenseSchema);
const Income = mongoose.model('Income', incomeSchema);

// Routes

// POST /expenses → add new expense
app.post('/expenses', async (req, res) => {
    try {
        const expense = new Expense(req.body);
        await expense.save();
        res.status(201).json(expense);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// GET /expenses → list all expenses
app.get('/expenses', async (req, res) => {
    try {
        const expenses = await Expense.find().sort({ date: -1 });
        res.json(expenses);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// POST /income → add new income
app.post('/income', async (req, res) => {
    try {
        const income = new Income(req.body);
        await income.save();
        res.status(201).json(income);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// GET /income → list all income
app.get('/income', async (req, res) => {
    try {
        const incomes = await Income.find().sort({ date: -1 });
        res.json(incomes);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// GET /summary/:month → return totals for income, expenses, and net balance
// Month expected as YYYY-MM
app.get('/summary/:month', async (req, res) => {
    try {
        const monthStr = req.params.month; // e.g., "2024-03"
        const startDate = new Date(`${monthStr}-01`);
        const endDate = new Date(startDate);
        endDate.setMonth(endDate.getMonth() + 1);

        const expensesForMonth = await Expense.find({
            date: { $gte: startDate, $lt: endDate }
        });

        const incomeForMonth = await Income.find({
            date: { $gte: startDate, $lt: endDate }
        });

        const totalExpenses = expensesForMonth.reduce((acc, curr) => acc + curr.amount, 0);
        const totalIncome = incomeForMonth.reduce((acc, curr) => acc + curr.amount, 0);

        res.json({
            totalIncome,
            totalExpenses,
            netBalance: totalIncome - totalExpenses
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

module.exports = app;
