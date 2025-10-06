import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import {
  createIncome,
  getIncomes,
  updateIncome,
  deleteIncome,
} from "../controllers/incomeController.js";
const router = express.Router();
router.use(authMiddleware);
router.post("/", createIncome);      // Create income
router.get("/", getIncomes);         // Get all incomes
router.put("/:id", updateIncome);    // Update income
router.delete("/:id", deleteIncome); // Delete income

export default router;
