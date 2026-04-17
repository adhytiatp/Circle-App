import express from "express";
import {
  forgotPassword,
  login,
  register,
  resetPassword,
} from "../controllers/AuthController";
import { authenticate } from "../middlewares/authMiddleware";

const router = express.Router();

// register
router.post("/register", register);
// login
router.post("/login", login);
// forgot password
router.post("/forgot-password", forgotPassword);
// reset password
router.post("/reset-password", resetPassword);

// jwt token
router.get("/check", authenticate, (req, res) => {
  res.json({ message: "Token valid", user: (req as any).user });
});

export default router;
