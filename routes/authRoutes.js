import express from "express";
import { signupUser, loginUser } from "../controllers/authController.js";
const router = express.Router();
router.get("/test", (req, res) => {
  res.json({ message: "Auth route working fine 🚀" });
});
router.post("/signup", signupUser);

router.post("/login", loginUser);

export default router;
