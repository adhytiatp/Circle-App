import express from "express";
import authRoutes from "./authRoutes";
import threadRoutes from "./threadRoutes";

const router = express.Router();

// Route grouping for API domains.
router.use("/auth", authRoutes);
router.use("/threads", threadRoutes);

export default router;
