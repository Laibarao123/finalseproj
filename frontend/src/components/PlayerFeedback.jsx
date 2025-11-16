
import React, { useState, useEffect } from "react";
import axios from "axios";
import { Send, MessageSquare, User } from "lucide-react";
import { motion } from "framer-motion";

const API_URL = "http://localhost:4000/api/feedbacks";

const PlayerFeedback = () => {
  const [user, setUser] = useState("");
  const [message, setMessage] = useState("");
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);

  // =======================
  // FETCH FEEDBACKS FROM BACKEND
  // =======================
  const fetchFeedbacks = async () => {
    try {
      setLoading(true);
      const { data } = await axios.get(API_URL);
      if (data.success) {
        setFeedbacks(data.feedbacks);
      }
    } catch (error) {
      console.error("❌ Error fetching feedbacks:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFeedbacks();
  }, []);

  // =======================
  // SUBMIT FEEDBACK TO BACKEND
  // =======================
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user.trim() || !message.trim()) {
      alert("⚠️ Please fill in both fields!");
      return;
    }

    try {
      const { data } = await axios.post(API_URL, { user, message });
      if (data.success) {
        alert("✅ Feedback submitted successfully!");
        setUser("");
        setMessage("");
        fetchFeedbacks(); // refresh feedback list
      }
    } catch (error) {
      console.error("❌ Error submitting feedback:", error);
      alert("Something went wrong while submitting feedback!");
    }
  };

  // =======================
  // JSX RENDER
  // =======================
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-100 via-indigo-50 to-white flex flex-col items-center p-6">
      {/* Header */}
      <motion.div
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.7 }}
        className="text-center mt-10 mb-6"
      >
        <h1 className="text-4xl font-extrabold text-purple-700 flex items-center justify-center gap-2">
          <MessageSquare className="text-purple-600" size={36} />
          Player Feedback
        </h1>
        <p className="text-gray-600 mt-2 text-lg">
          Share your experience and help us improve your quiz journey!
        </p>
      </motion.div>

      <div className="w-full max-w-6xl grid md:grid-cols-2 gap-8">
        {/* ================= FORM ================= */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="bg-white p-8 rounded-3xl shadow-2xl border border-purple-100"
        >
          <h2 className="text-2xl font-semibold text-purple-700 mb-4">
            Submit Your Feedback
          </h2>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-purple-700 mb-1">
                Your Name
              </label>
              <div className="relative">
                <User className="absolute left-3 top-3 text-purple-400" size={18} />
                <input
                  type="text"
                  value={user}
                  onChange={(e) => setUser(e.target.value)}
                  className="w-full border border-purple-200 rounded-xl px-10 py-2 focus:outline-none focus:ring-2 focus:ring-purple-400"
                  placeholder="Enter your name"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-purple-700 mb-1">
                Your Feedback
              </label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={5}
                className="w-full border border-purple-200 rounded-xl px-4 py-2 focus:outline-none focus:ring-2 focus:ring-purple-400"
                placeholder="Type your feedback here..."
              ></textarea>
            </div>

            <button
              type="submit"
              className="w-full bg-purple-600 text-white py-3 rounded-xl flex items-center justify-center gap-2 hover:bg-purple-700 transition duration-300 shadow-lg"
            >
              <Send size={18} /> Send Feedback
            </button>
          </form>
        </motion.div>

        {/* ================= FEEDBACK LIST ================= */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="bg-white p-8 rounded-3xl shadow-2xl border border-purple-100 overflow-y-auto max-h-[70vh]"
        >
          <h2 className="text-2xl font-semibold text-purple-700 mb-4">
            Recent Feedbacks
          </h2>

          {loading ? (
            <p className="text-gray-500 text-center mt-10">Loading feedbacks...</p>
          ) : feedbacks.length === 0 ? (
            <p className="text-gray-500 text-center mt-10">
              No feedback yet. Be the first to share your thoughts!
            </p>
          ) : (
            <div className="space-y-5">
              {feedbacks.map((fb, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="border border-purple-100 rounded-2xl p-4 bg-gradient-to-br from-purple-50 to-white hover:shadow-lg transition"
                >
                  <p className="font-semibold text-gray-800">{fb.user}</p>
                  <p className="text-gray-600 mt-1">{fb.message}</p>
                  {fb.reply ? (
                    <p className="mt-2 text-sm text-green-600">
                      💬 Admin Reply: {fb.reply}
                    </p>
                  ) : (
                    <p className="mt-2 text-sm text-gray-400 italic">
                      Awaiting admin response...
                    </p>
                  )}
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default PlayerFeedback;
