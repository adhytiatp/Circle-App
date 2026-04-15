import express from "express";
import authRoutes from "./authRoutes";
import threadRoutes from "./threadRoutes";
import userRoutes from "./userRoutes";

const router = express.Router();

// Route grouping for API domains.
router.use("/auth", authRoutes);
router.use("/threads", threadRoutes);
router.use("/users", userRoutes);

export default router;
