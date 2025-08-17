import express from "express";
import {
  getRepoDetails,
  getRepoContributors,
} from "../controllers/RepoController.js";

const router = express.Router();

router.get("/:owner/:repo", getRepoDetails);

router.get("/contributors/:owner/:repo", getRepoContributors);

export default router;
