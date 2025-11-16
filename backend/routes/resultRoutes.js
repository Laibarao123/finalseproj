
// import express from "express";
// import { saveResult, getUserResults } from "../controllers/resultController.js";
// import { authMiddleware } from "../middleware/auth.js";

// const router = express.Router();

// // Save quiz result
// router.post("/save", authMiddleware, saveResult);

// // Get all results of logged-in user
// router.get("/user", authMiddleware, getUserResults);

// export default router;


import express from "express";
import { saveResult, getUserResults, getAllResults } from "../controllers/resultController.js";
import { authMiddleware } from "../middleware/auth.js";

const router = express.Router();

// Save a new quiz result
router.post("/save", authMiddleware, saveResult);

// Get results of the logged-in user
router.get("/user", authMiddleware, getUserResults);

// ✅ Get all player results for leaderboard
router.get("/all", getAllResults); // no auth needed for public leaderboard (optional)

export default router;
