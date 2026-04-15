import express from "express";
import {
  followUser,
  getProfileByUsername,
  searchUsers,
  getSuggestedUsers,
  getUserFollows,
  removeFollower,
  unfollowUser,
  updateMyProfile,
} from "../controllers/UserController";
import { authenticate } from "../middlewares/authMiddleware";
import { uploadProfileImages } from "../middlewares/uploadMiddleware";

const router = express.Router();

router.get("/by-username/:username", authenticate, getProfileByUsername);
router.get("/suggestions", authenticate, getSuggestedUsers);
router.get("/search", authenticate, searchUsers);
router.get("/:id/follows", authenticate, getUserFollows);
router.post("/:id/follow", authenticate, followUser);
router.delete("/:id/follow", authenticate, unfollowUser);
router.delete("/:id/follower", authenticate, removeFollower);
router.patch("/me/profile", authenticate, uploadProfileImages, updateMyProfile);

export default router;
