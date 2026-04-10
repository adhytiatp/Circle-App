import express from "express";
import {
  forgotPassword,
  login,
  register,
  resetPassword,
} from "../controllers/AuthController";
import { authenticate } from "../middlewares/authMiddleware";

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);

router.get("/check", authenticate, (req, res) => {
  res.json({ message: "Token valid", user: (req as any).user });
});

export default router;
