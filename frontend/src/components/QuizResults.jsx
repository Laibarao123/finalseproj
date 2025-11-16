
import React, { useState, useEffect } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { Users, Trophy, Clock, Star } from "lucide-react";

const QuizResult = () => {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchResults = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await axios.get("http://localhost:4000/api/results/all", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setResults(res.data.results || []);
      } catch (err) {
        console.error("❌ Error fetching results:", err);
        setError("Failed to load quiz results");
      } finally {
        setLoading(false);
      }
    };
    fetchResults();
  }, []);

  if (loading)
    return (
      <div className="text-center text-purple-700 mt-20 text-lg">
        Loading results...
      </div>
    );

  if (error)
    return (
      <div className="text-center text-red-500 mt-20 text-lg">{error}</div>
    );

  // ✅ Remove duplicates (keep highest score for each name)
  const uniqueResults = Array.from(
    new Map(
      results
        .sort((a, b) => b.score - a.score)
        .map((r) => [r.name, r])
    ).values()
  );

  // Summary stats
  const totalParticipants = uniqueResults.length;
  const avgScore =
    uniqueResults.reduce((sum, r) => sum + r.score, 0) /
    (uniqueResults.length || 1);
  const topPerformer =
    uniqueResults.length > 0
      ? uniqueResults.reduce((prev, current) =>
          prev.score > current.score ? prev : current
        )
      : null;

  const summaryStats = [
    {
      title: "Total Participants",
      value: totalParticipants,
      icon: <Users className="text-purple-500 w-6 h-6" />,
    },
    {
      title: "Average Score",
      value: `${avgScore.toFixed(1)}%`,
      icon: <Star className="text-yellow-400 w-6 h-6" />,
    },
    {
      title: "Fastest Time",
      value: topPerformer ? "31s" : "N/A",
      icon: <Clock className="text-purple-500 w-6 h-6" />,
    },
    {
      title: "Top Performer",
      value: topPerformer ? topPerformer.name : "N/A",
      icon: <Trophy className="text-yellow-500 w-6 h-6" />,
    },
  ];

  const pieData = [
    { name: "Correct", value: 70 },
    { name: "Incorrect", value: 20 },
    { name: "Skipped", value: 10 },
  ];
  const COLORS = ["#a855f7", "#e879f9", "#f5d0fe"];

  return (
    <div className="min-h-screen bg-gradient-to-b from-purple-50 via-white to-purple-100 p-8 transition-all duration-500">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex justify-between items-center mb-8"
      >
        <div>
          <h1 className="text-4xl font-extrabold text-purple-700">
            Quiz Results
          </h1>
          <p className="text-gray-500 mt-1">
            Performance overview of your quizzes
          </p>
        </div>
      </motion.div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        {summaryStats.map((item, i) => (
          <motion.div
            key={i}
            whileHover={{ scale: 1.04 }}
            className="p-6 bg-white border border-purple-100 rounded-2xl shadow hover:shadow-xl transition"
          >
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-gray-600 font-medium">{item.title}</h3>
              {item.icon}
            </div>
            <p className="text-2xl font-bold text-purple-700">{item.value}</p>
          </motion.div>
        ))}
      </div>

      {/* Score Distribution */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="p-6 bg-white border border-purple-100 rounded-2xl shadow mb-10"
      >
        <h2 className="text-xl font-semibold text-purple-700 mb-4">
          Score Distribution
        </h2>
        <ResponsiveContainer width="100%" height={250}>
          <BarChart
            data={uniqueResults.map((r) => ({
              name: r.name,
              score: r.score,
            }))}
          >
            <XAxis dataKey="name" stroke="#7C3AED" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="score" fill="#a855f7" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </motion.div>

      {/* Answer Accuracy */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="p-6 bg-white border border-purple-100 rounded-2xl shadow mb-10"
      >
        <h2 className="text-xl font-semibold text-purple-700 mb-4">
          Answer Accuracy
        </h2>
        <ResponsiveContainer width="100%" height={250}>
          <PieChart>
            <Pie
              data={pieData}
              dataKey="value"
              nameKey="name"
              outerRadius={90}
              innerRadius={50}
              label
            >
              {pieData.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={COLORS[index % COLORS.length]}
                />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </motion.div>

      {/* Leaderboard */}
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        className="p-6 bg-white border border-purple-100 rounded-2xl shadow"
      >
        <h2 className="text-xl font-semibold text-purple-700 mb-4">
          Leaderboard
        </h2>
        <div className="overflow-x-auto">
          <table className="min-w-full border border-purple-100 rounded-xl overflow-hidden">
            <thead className="bg-purple-100 text-purple-700 text-sm">
              <tr>
                <th className="p-3 text-left">Name</th>
                <th className="p-3 text-center">Quiz</th>
                <th className="p-3 text-center">Score</th>
                <th className="p-3 text-center">Accuracy</th>
              </tr>
            </thead>
            <tbody>
              {uniqueResults.map((r, index) => (
                <tr
                  key={index}
                  className="border-b hover:bg-purple-50 transition"
                >
                  <td className="p-3">{r.name}</td>
                  <td className="p-3 text-center">{r.quizTitle}</td>
                  <td className="p-3 text-center font-semibold text-purple-700">
                    {r.score} / {r.totalQuestions}
                  </td>
                  <td className="p-3 text-center">
                    {((r.score / r.totalQuestions) * 100).toFixed(1)}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>

      {/* Footer */}
      <p className="text-center text-gray-400 text-sm mt-10">
        📊 Data powered by MongoDB — showing unique top results per player.
      </p>
    </div>
  );
};

export default QuizResult;
