import express from "express";
import { createExpense, getExpenses, updateExpense, deleteExpense } from "../controllers/expenseController.js";
import auth from "../middleware/authMiddleware.js";
const router = express.Router();
router.use(auth);
router.post("/", createExpense);
router.get("/", getExpenses);
router.put("/:id", updateExpense);
router.delete("/:id", deleteExpense);

export default router;

