import express from "express";
import {
  getSingleUserProfile,
  getUserRepos,
  getUserProfileWithT,
} from "../controllers/UserController.js";

const router = express.Router();

router.get("/profile", getUserProfileWithT);

//fetches repositories for a specific user
router.get("/:username/repos", getUserRepos);

router.get("/:username", getSingleUserProfile);

export default router;
