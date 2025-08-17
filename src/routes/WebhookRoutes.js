import express from "express";
import { updateForActions } from "../controllers/WebHookController.js";
const router = express.Router();

router.get("", updateForActions);

export default router;
