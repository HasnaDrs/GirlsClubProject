import express from "express";
import { register, login } from "../controllers/authcontroll.js";
const router = express.Router();

router.post("/register", register);
router.post("/login", login);
export default router;