import Income from "../models/Income.js";
export const createIncome = async (req, res) => {
  try {
    const { source, amount, date } = req.body;

    if (!source || amount === undefined || amount === null) {
      return res.status(400).json({ message: "Source and amount are required" });
    }

    const income = await Income.create({
      user: req.user._id,
      source: source.trim(),
      amount: Number(amount),
      date: date ? new Date(date) : new Date(),
    });

    res.status(201).json(income);
  } catch (error) {
    console.error("❌ Error creating income:", error);
    res.status(500).json({ message: "Server error while creating income" });
  }
};
export const getIncomes = async (req, res) => {
  try {
    const incomes = await Income.find({ user: req.user._id }).sort({ date: -1 });
    res.status(200).json(incomes);
  } catch (error) {
    console.error("❌ Error fetching incomes:", error);
    res.status(500).json({ message: "Server error while fetching incomes" });
  }
};
export const updateIncome = async (req, res) => {
  try {
    const { id } = req.params;
    const { source, amount, date } = req.body;

    const income = await Income.findOne({ _id: id, user: req.user._id });
    if (!income) {
      return res.status(404).json({ message: "Income not found" });
    }

    if (source !== undefined) income.source = source.trim();
    if (amount !== undefined) income.amount = Number(amount);
    if (date !== undefined) income.date = new Date(date);

    await income.save();
    res.status(200).json(income);
  } catch (error) {
    console.error("❌ Error updating income:", error);
    res.status(500).json({ message: "Server error while updating income" });
  }
};
export const deleteIncome = async (req, res) => {
  try {
    const { id } = req.params;

    const income = await Income.findOneAndDelete({
      _id: id,
      user: req.user._id,
    });

    if (!income) {
      return res.status(404).json({ message: "Income not found" });
    }

    res.status(200).json({ message: "Income deleted successfully" });
  } catch (error) {
    console.error("❌ Error deleting income:", error);
    res.status(500).json({ message: "Server error while deleting income" });
  }
};
