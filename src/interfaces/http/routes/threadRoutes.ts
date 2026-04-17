import express from "express";
import {
  createCommentOrReply,
  createThread,
  deleteThread,
  getAllThreads,
  searchThreads,
  getThreadDetail,
  getThreadComments,
  updateThreadReply,
  deleteThreadReply,
  likeThread,
  unlikeThread,
  updateThread,
} from "../controllers/ThreadController";
import { authenticate } from "../middlewares/authMiddleware";
import {
  uploadReplyImage,
  uploadThreadImage,
} from "../middlewares/uploadMiddleware";

const router = express.Router();

// create thread
router.post("/", authenticate, uploadThreadImage, createThread);
// postingan
router.get("/", authenticate, getAllThreads);
router.get("/search", authenticate, searchThreads);
// thread
router.get("/:id", authenticate, getThreadDetail);
// edit thread
router.put("/:id", authenticate, updateThread);
// reply
router.post(
  "/:id/comments",
  authenticate,
  uploadReplyImage,
  createCommentOrReply,
);
router.get("/:id/comments", authenticate, getThreadComments);
router.put("/:id/comments/:commentId", authenticate, updateThreadReply);
router.delete("/:id/comments/:commentId", authenticate, deleteThreadReply);
// like
router.post("/:id/likes", authenticate, likeThread);
router.delete("/:id/likes", authenticate, unlikeThread);
router.delete("/:id", authenticate, deleteThread);

export default router;
