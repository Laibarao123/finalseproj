
import Result from "../models/resultModel.js";
import User from "../models/userModel.js";

// Save result with JWT user
export const saveResult = async (req, res) => {
  try {
    const { quizTitle, totalQuestions, correctAnswers, wrongAnswers, score, accuracy } = req.body;

    const result = new Result({
      user: req.user._id,
      name: req.user.name,
      email: req.user.email,
      quizTitle,
      totalQuestions,
      correctAnswers,
      wrongAnswers,
      score,
      accuracy,
    });

    await result.save();

    return res.status(201).json({
      success: true,
      message: "Result saved successfully!",
      result,
    });
  } catch (error) {
    console.error("❌ Error saving result:", error);
    return res.status(500).json({
      success: false,
      message: "Error saving result",
      error: error.message,
    });
  }
};

// Get results of logged-in user
export const getUserResults = async (req, res) => {
  try {
    const results = await Result.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, results });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching user results",
      error: error.message,
    });
  }
};


// ✅ Get all results of all players (no duplicates)
export const getAllResults = async (req, res) => {
  try {
    const allResults = await Result.find()
      .sort({ score: -1, createdAt: -1 })
      .select("-__v");

    // 🧠 Remove duplicates by user (keep highest score only)
    const uniqueResultsMap = new Map();
    allResults.forEach((r) => {
      if (!uniqueResultsMap.has(r.email)) {
        uniqueResultsMap.set(r.email, r);
      }
    });

    const uniqueResults = Array.from(uniqueResultsMap.values());

    res.status(200).json({ success: true, results: uniqueResults });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching all results",
      error: error.message,
    });
  }
};
