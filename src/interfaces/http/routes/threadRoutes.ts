import express from "express";
import {
  createCommentOrReply,
  createThread,
  deleteThread,
  getAllThreads,
  getThreadComments,
} from "../controllers/ThreadController";
import { authenticate } from "../middlewares/authMiddleware";

const router = express.Router();

router.post("/", authenticate, createThread);
router.get("/", authenticate, getAllThreads);
router.post("/:id/comments", authenticate, createCommentOrReply);
router.get("/:id/comments", authenticate, getThreadComments);
router.delete("/:id", authenticate, deleteThread);

export default router;
