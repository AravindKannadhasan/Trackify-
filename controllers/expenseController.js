import Expense from "../models/Expense.js";

export const createExpense = async (req, res) => {
  try {
    const { title, amount, category, date } = req.body;

    if (!title || amount === undefined)
      return res
        .status(400)
        .json({ message: "Title and amount required" });

    const expense = await Expense.create({
      user: req.user._id,
      title,
      amount,
      category,
      date: date ? new Date(date) : undefined,
    });

    res.status(201).json(expense);
  } catch (err) {
    console.error("❌ Error creating expense:", err);
    res.status(500).json({ message: "Server error" });
  }
};

export const getExpenses = async (req, res) => {
  try {
    const expenses = await Expense.find({ user: req.user._id }).sort({
      date: -1,
      createdAt: -1,
    });
    res.json(expenses);
  } catch (err) {
    console.error("❌ Error fetching expenses:", err);
    res.status(500).json({ message: "Server error" });
  }
};

export const updateExpense = async (req, res) => {
  try {
    const { id } = req.params;
    const expense = await Expense.findOne({ _id: id, user: req.user._id });
    if (!expense)
      return res.status(404).json({ message: "Expense not found" });

    const { title, amount, category, date } = req.body;

    if (title !== undefined) expense.title = title;
    if (amount !== undefined) expense.amount = amount;
    if (category !== undefined) expense.category = category;
    if (date !== undefined)
      expense.date = date ? new Date(date) : expense.date;

    await expense.save();
    res.json(expense);
  } catch (err) {
    console.error("❌ Error updating expense:", err);
    res.status(500).json({ message: "Server error" });
  }
};

export const deleteExpense = async (req, res) => {
  try {
    const { id } = req.params;
    const expense = await Expense.findOneAndDelete({
      _id: id,
      user: req.user._id,
    });

    if (!expense)
      return res.status(404).json({ message: "Expense not found" });

    res.json({ message: "Deleted" });
  } catch (err) {
    console.error("❌ Error deleting expense:", err);
    res.status(500).json({ message: "Server error" });
  }
};
