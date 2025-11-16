
import React, { useState, useEffect } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import { Trophy, Search, ArrowUpDown, Medal, Loader2, AlertCircle } from "lucide-react";

const Leaderboard = () => {
  const [players, setPlayers] = useState([]);
  const [filteredPlayers, setFilteredPlayers] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("score");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  
  useEffect(() => {
  const fetchLeaderboard = async () => {
    try {
      const res = await axios.get("http://localhost:4000/api/results/all");

      // ✅ Make sure we set an array, not an object
      const data = Array.isArray(res.data)
        ? res.data
        : res.data.results || res.data.data || [];

      setPlayers(data);
      setFilteredPlayers(data);
      setLoading(false);
    } catch (err) {
      console.error("Error fetching leaderboard:", err);
      setError("Failed to load leaderboard data 😞");
      setLoading(false);
    }
  };
  fetchLeaderboard();
}, []);


  // Handle search & sorting
  useEffect(() => {
    let filtered = players.filter((p) =>
      p.name?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    filtered.sort((a, b) =>
      sortBy === "score" ? b.score - a.score : b.accuracy - a.accuracy
    );

    setFilteredPlayers(filtered);
  }, [searchTerm, sortBy, players]);

  const getMedalColor = (rank) => {
    if (rank === 1) return "text-yellow-400";
    if (rank === 2) return "text-gray-300";
    if (rank === 3) return "text-amber-600";
    return "text-purple-400";
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-100 via-white to-purple-200">
        <Loader2 className="w-10 h-10 text-purple-600 animate-spin" />
        <p className="ml-3 text-lg text-purple-700 font-semibold">
          Loading leaderboard...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-purple-100 via-white to-purple-200">
        <AlertCircle className="w-10 h-10 text-red-500 mb-2" />
        <p className="text-lg font-semibold text-red-500">{error}</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-100 via-white to-purple-200 flex flex-col items-center py-10 px-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="flex flex-col items-center mb-10"
      >
        <div className="flex items-center gap-3 mb-2">
          <Trophy className="w-10 h-10 text-purple-600" />
          <h1 className="text-5xl font-extrabold text-purple-700 tracking-wide drop-shadow-sm">
            Leaderboard
          </h1>
        </div>
        <p className="text-gray-600 text-lg">
          See who’s dominating the quiz world 🌟
        </p>
      </motion.div>

      {/* Search + Sort Controls */}
      <div className="flex flex-col sm:flex-row gap-4 mb-8 items-center w-full max-w-5xl">
        <div className="relative w-full sm:w-1/2">
          <Search className="absolute left-3 top-3 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Search player..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-3 rounded-xl border border-purple-200 shadow-sm focus:ring-2 focus:ring-purple-300 outline-none bg-white/80"
          />
        </div>

        <button
          onClick={() => setSortBy(sortBy === "score" ? "accuracy" : "score")}
          className="flex items-center gap-2 px-5 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-xl shadow-md hover:from-purple-700 hover:to-indigo-700 transition w-full sm:w-auto"
        >
          <ArrowUpDown className="w-4 h-4" />
          Sort by {sortBy === "score" ? "Accuracy" : "Score"}
        </button>
      </div>

      {/* Leaderboard Table */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-6xl bg-white/90 backdrop-blur-lg rounded-2xl shadow-2xl overflow-hidden border border-purple-100"
      >
        <table className="w-full text-left border-collapse">
          <thead className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white">
            <tr>
              <th className="py-4 px-6 text-lg font-semibold">Rank</th>
              <th className="py-4 px-6 text-lg font-semibold">Player</th>
              <th className="py-4 px-6 text-center text-lg font-semibold">Score</th>
              <th className="py-4 px-6 text-center text-lg font-semibold">Accuracy</th>
            </tr>
          </thead>
          <tbody>
            {filteredPlayers.length > 0 ? (
              filteredPlayers.map((player, index) => (
                <motion.tr
                  key={player._id || index}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.03 }}
                  className="border-b border-purple-100 hover:bg-purple-50/60 transition"
                >
                  <td className="py-4 px-6 font-semibold text-center">
                    <span className={getMedalColor(index + 1)}>
                      {index + 1 <= 3 ? (
                        <Medal className="inline w-6 h-6" />
                      ) : (
                        `#${index + 1}`
                      )}
                    </span>
                  </td>
                  <td className="py-4 px-6 font-medium text-gray-800">
                    {player.name || "Unknown Player"}
                  </td>
                  <td className="py-4 px-6 text-center font-bold text-purple-700">
                    {player.score ?? 0}
                  </td>
                  <td className="py-4 px-6 text-center text-gray-700">
                    {player.accuracy ?? 0}%
                  </td>
                </motion.tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan="4"
                  className="text-center py-6 text-gray-500 font-medium"
                >
                  No players found 🚫
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </motion.div>

      {/* Footer */}
      <p className="mt-8 text-sm text-gray-500">
        Rankings refresh automatically after every quiz session 🔄
      </p>
    </div>
  );
};

export default Leaderboard;
