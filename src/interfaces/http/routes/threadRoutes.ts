import express from "express";
import {
  createCommentOrReply,
  createThread,
  deleteThread,
  getAllThreads,
  searchThreads,
  getThreadDetail,
  getThreadComments,
  likeThread,
  unlikeThread,
  updateThread,
} from "../controllers/ThreadController";
import { authenticate } from "../middlewares/authMiddleware";
import { uploadReplyImage, uploadThreadImage } from "../middlewares/uploadMiddleware";

const router = express.Router();

router.post("/", authenticate, uploadThreadImage, createThread);
router.get("/", authenticate, getAllThreads);
router.get("/search", authenticate, searchThreads);
router.get("/:id", authenticate, getThreadDetail);
router.put("/:id", authenticate, updateThread);
router.post("/:id/comments", authenticate, uploadReplyImage, createCommentOrReply);
router.get("/:id/comments", authenticate, getThreadComments);
router.post("/:id/likes", authenticate, likeThread);
router.delete("/:id/likes", authenticate, unlikeThread);
router.delete("/:id", authenticate, deleteThread);

export default router;
