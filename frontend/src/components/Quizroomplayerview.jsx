

import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import axios from "axios";

const QuizRoomPlayerView = () => {
  const { quizId } = useParams();
  const navigate = useNavigate();

  const [stage, setStage] = useState("lobby");
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selected, setSelected] = useState(null);
  const [timeLeft, setTimeLeft] = useState(12);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [rank, setRank] = useState(5);
  const [feedback, setFeedback] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [quizTitle, setQuizTitle] = useState("");
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [answers, setAnswers] = useState([]);

  const reportRef = useRef();

  const participants = ["You", "Ali", "Sara", "Hassan", "Fatima", "John"];

  // Fetch quiz and user data
  useEffect(() => {
    const fetchQuiz = async () => {
      try {
        const res = await axios.get(`http://localhost:4000/api/quiz/${quizId}`);
        if (res.data.success && res.data.quiz) {
          const formatted = res.data.quiz.questions.map((q) => ({
            question: q.text,
            options: q.options.map((o) => o.text),
            answer: q.options.findIndex((o) => o.isCorrect),
            category: res.data.quiz.category || "General",
            explanation: q.explanation || "No explanation provided.",
          }));
          setQuestions(formatted);
          setQuizTitle(res.data.quiz.title);
        }
      } catch (err) {
        console.error("Error fetching quiz:", err);
      }
    };



const fetchUser = async () => {
  try {
    // Get token from localStorage
    const token = localStorage.getItem("token");
    if (!token) return;

    // Call backend current user API with Authorization header
    const res = await axios.get("http://localhost:4000/api/auth/current", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (res.data.success && res.data.user) setUser(res.data.user);
  } catch (err) {
    console.error("Error fetching user:", err);
  } finally {
    setLoading(false);
  }
};


    fetchQuiz();
    fetchUser();
  }, [quizId]);

  // Auto transition from lobby to quiz
  useEffect(() => {
    if (stage === "lobby") {
      const timer = setTimeout(() => setStage("question"), 4000);
      return () => clearTimeout(timer);
    }
  }, [stage]);

  // Timer for questions
  useEffect(() => {
    if (stage === "question" && timeLeft > 0) {
      const interval = setInterval(() => setTimeLeft((t) => t - 1), 1000);
      return () => clearInterval(interval);
    } else if (timeLeft === 0) {
      handleLockAnswer();
    }
  }, [timeLeft, stage]);

  // Lock answer
  const handleLockAnswer = () => {
    if (!questions[questionIndex]) return;
    const correct = selected === questions[questionIndex].answer;

    setAnswers((prev) => [
      ...prev,
      {
        question: questions[questionIndex].question,
        options: questions[questionIndex].options,
        correctAnswer: questions[questionIndex].answer,
        selectedAnswer: selected !== null ? selected : -1,
        isCorrect: correct,
      },
    ]);

    if (correct) {
      setScore((s) => s + 10);
      setStreak((st) => st + 1);
      setRank((r) => Math.max(1, r - 1));
      setFeedback("correct");
      confetti({ spread: 70, origin: { y: 0.7 } });
    } else {
      setStreak(0);
      setFeedback("wrong");
    }

    setStage("feedback");

    setTimeout(() => {
      if (questionIndex + 1 < questions.length) {
        setQuestionIndex((i) => i + 1);
        setSelected(null);
        setTimeLeft(12);
        setStage("question");
      } else {
        setStage("summary");
      }
    }, 2000);
  };

  const handleSelect = (i) => {
    if (selected === null && stage === "question") setSelected(i);
  };

  // Compute stats
  const correctAnswers = score / 10;
  const wrongAnswers = questions.length - correctAnswers;
  const accuracy = Math.round((score / (questions.length * 10)) * 100);












useEffect(() => {
  const saveResultAfterQuiz = async () => {
    if (!user || questions.length === 0) return;

    try {
      const token = localStorage.getItem("token");
      if (!token) return;

      await axios.post(
        "http://localhost:4000/api/results/save",
        {
          quizTitle,
          totalQuestions: questions.length,
          correctAnswers,
          wrongAnswers,
          score,
          accuracy,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      console.log("✅ Result saved successfully");
    } catch (err) {
      console.error("❌ Error saving result:", err.response?.data || err.message);
    }
  };

  if (stage === "summary") saveResultAfterQuiz();
}, [stage, user]);


  // ✅ New Simple Download Report Function
  const downloadReport = () => {
    const printWindow = window.open("", "", "width=900,height=700");
    const reportContent = reportRef.current.innerHTML;
    printWindow.document.write(`
      <html>
        <head>
          <title>${quizTitle} - Quiz Report</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 30px; }
            h1, h2, h3 { color: #4b0082; }
            table { border-collapse: collapse; width: 100%; margin-top: 20px; }
            th, td { border: 1px solid #999; padding: 8px; text-align: left; font-size: 13px; }
            th { background-color: #4b0082; color: white; }
            tr:nth-child(even) { background-color: #f2f2f2; }
          </style>
        </head>
        <body>${reportContent}</body>
      </html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  return (
    <AnimatePresence mode="wait">
      {/* LOBBY */}
      {stage === "lobby" && (
        <motion.div
          key="lobby"
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6 }}
          className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-purple-100 via-purple-200 to-indigo-100 text-center"
        >
          <div className="bg-white/70 backdrop-blur-xl shadow-xl rounded-2xl p-10 w-[90%] md:w-[650px] border border-purple-200">
            <h1 className="text-4xl font-bold text-purple-700">{quizTitle || "Quiz Lobby"}</h1>
            <p className="mt-2 text-gray-600 text-sm">Waiting for host to start... ⏳</p>
            <div className="mt-8 flex flex-wrap justify-center gap-2">
              {participants.map((p, i) => (
                <div
                  key={i}
                  className="bg-gradient-to-r from-purple-500 to-indigo-500 text-white px-4 py-1.5 rounded-full text-sm shadow-md"
                >
                  {p}
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      )}

      {/* QUESTION */}
      {stage === "question" && questions[questionIndex] && (
        <motion.div
          key="question"
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5 }}
          className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 via-purple-100 to-pink-100 p-6"
        >
          <div className="max-w-4xl w-full bg-white/80 backdrop-blur-xl border border-white/40 rounded-2xl shadow-2xl p-8">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold text-purple-600">
                Q{questionIndex + 1}: {questions[questionIndex].category}
              </h2>
              <div className="text-sm text-gray-600">
                ⏱ <span className="font-semibold">{timeLeft}s</span>
              </div>
            </div>

            <h1 className="text-2xl md:text-3xl font-bold text-gray-800 mb-6">
              {questions[questionIndex].question}
            </h1>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {questions[questionIndex].options.map((opt, i) => (
                <motion.button
                  key={i}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => handleSelect(i)}
                  className={`p-4 rounded-xl border-2 text-left font-semibold transition-all duration-300 ${
                    selected === i
                      ? "border-yellow-400 bg-yellow-100 text-black"
                      : "border-transparent bg-white/50 hover:bg-white"
                  }`}
                >
                  {String.fromCharCode(65 + i)}. {opt}
                </motion.button>
              ))}
            </div>

            <div className="mt-6 flex justify-between items-center">
              <div className="text-sm text-gray-600">
                🎯 Score: <span className="font-bold">{score}</span> | 🔥 Streak:{" "}
                <span className="font-bold">{streak}</span> | 🏅 Rank: #{rank}
              </div>
              <button
                onClick={handleLockAnswer}
                className="px-6 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-semibold rounded-full shadow hover:scale-105 transition-transform"
              >
                Lock Answer
              </button>
            </div>
          </div>
        </motion.div>
      )}

      {/* SUMMARY */}
      {stage === "summary" && (
        <motion.div
          key="summary"
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6 }}
          className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-100 via-indigo-100 to-pink-100 p-4"
        >
          <div className="bg-white/90 backdrop-blur-xl p-8 rounded-2xl shadow-xl text-center w-full max-w-2xl border border-white/50">
            <h1 className="text-4xl font-bold text-purple-700 mb-4">🏁 Quiz Complete!</h1>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
              <div className="bg-green-100 p-4 rounded-xl shadow">
                <p className="text-gray-700">Score</p>
                <p className="text-2xl font-bold">{score}</p>
              </div>
              <div className="bg-blue-100 p-4 rounded-xl shadow">
                <p className="text-gray-700">Correct Answers</p>
                <p className="text-2xl font-bold">{correctAnswers}</p>
              </div>
              <div className="bg-red-100 p-4 rounded-xl shadow">
                <p className="text-gray-700">Wrong Answers</p>
                <p className="text-2xl font-bold">{wrongAnswers}</p>
              </div>
              <div className="bg-yellow-100 p-4 rounded-xl shadow">
                <p className="text-gray-700">Accuracy</p>
                <p className="text-2xl font-bold">{accuracy}%</p>
              </div>
            </div>
            <div className="flex justify-center gap-4">
              <button
                onClick={downloadReport}
                className="px-6 py-2 bg-green-500 text-white rounded-full shadow hover:bg-green-600 transition"
              >
                Download Report
              </button>
              <button
                onClick={() => navigate("/Leaderboard")}
                className="px-6 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-full shadow hover:from-purple-700 hover:to-indigo-700 transition"
              >
                Leaderboard
              </button>
            </div>
          </div>

          {/* Hidden Report HTML for Printing */}
          <div ref={reportRef} style={{ display: "none" }}>
            <h1>Quiz Result Report</h1>
            <h3>{quizTitle}</h3>
            <p><b>Name:</b> {user?.name}</p>
            <p><b>Email:</b> {user?.email}</p>
            <p><b>Date:</b> {new Date().toLocaleDateString()}</p>
            <hr />
            <h3>Summary</h3>
            <p>Total Questions: {questions.length}</p>
            <p>Correct Answers: {correctAnswers}</p>
            <p>Wrong Answers: {wrongAnswers}</p>
            <p>Score: {score}</p>
            <p>Accuracy: {accuracy}%</p>

            <h3>Question Details</h3>
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Question</th>
                  <th>Correct Answer</th>
                  <th>Your Answer</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {answers.map((a, i) => (
                  <tr key={i}>
                    <td>{i + 1}</td>
                    <td>{a.question}</td>
                    <td>{a.options[a.correctAnswer]}</td>
                    <td>{a.selectedAnswer !== -1 ? a.options[a.selectedAnswer] : "Not answered"}</td>
                    <td>{a.isCorrect ? "✅" : "❌"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default QuizRoomPlayerView;



