
import React, { useState, useEffect } from "react";
import axios from "axios";
import { Trash2, MessageCircle } from "lucide-react";
import { motion } from "framer-motion";

const API_URL = "http://localhost:4000/api/feedbacks";

const FeedbackCenter = () => {
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [replyText, setReplyText] = useState("");
  const [replyId, setReplyId] = useState(null);

  // =======================
  // Fetch feedbacks from backend
  // =======================
  const fetchFeedbacks = async () => {
    try {
      setLoading(true);
      const { data } = await axios.get(API_URL);
      if (data.success) setFeedbacks(data.feedbacks);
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
  // Delete feedback
  // =======================
  const handleDelete = async (id) => {
    if (!window.confirm("🗑️ Are you sure you want to delete this feedback?")) return;

    try {
      const { data } = await axios.delete(`${API_URL}/${id}`);
      if (data.success) {
        alert("✅ Feedback deleted successfully!");
        fetchFeedbacks();
      }
    } catch (error) {
      console.error("❌ Error deleting feedback:", error);
      alert("Failed to delete feedback.");
    }
  };

  // =======================
  // Reply to feedback
  // =======================
  const handleReply = (id, currentReply) => {
    setReplyId(id);
    setReplyText(currentReply || "");
  };

  const handleSaveReply = async () => {
    if (!replyText.trim()) return alert("⚠️ Please enter a reply message.");

    try {
      const { data } = await axios.put(`${API_URL}/reply/${replyId}`, {
        reply: replyText,
      });
      if (data.success) {
        alert("Reply saved successfully!");
        setReplyId(null);
        setReplyText("");
        fetchFeedbacks();
      }
    } catch (error) {
      console.error(" Error saving reply:", error);
      alert("Failed to save reply.");
    }
  };

  // =======================
  // JSX Render
  // =======================
  if (loading) {
    return (
      <div className="flex justify-center items-center h-64 text-purple-500 text-lg font-semibold">
        Loading feedbacks...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-100 via-indigo-50 to-white p-8 rounded-3xl">
      <motion.h2
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="text-3xl font-extrabold text-purple-700 mb-8 text-center"
      >
        Feedback Management Center
      </motion.h2>

      <div className="bg-white rounded-3xl shadow-lg border border-purple-100 overflow-x-auto">
        <table className="min-w-full divide-y divide-purple-200">
          <thead className="bg-gradient-to-r from-purple-100 to-indigo-100">
            <tr>
              <th className="px-6 py-3 text-left text-sm font-semibold text-purple-700">User</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-purple-700">Message</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-purple-700">Reply</th>
              <th className="px-6 py-3 text-center text-sm font-semibold text-purple-700">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-purple-100">
            {feedbacks.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-6 py-8 text-center text-gray-400">
                  No feedbacks yet 
                </td>
              </tr>
            ) : (
              feedbacks.map((fb, i) => (
                <motion.tr
                  key={fb._id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="hover:bg-purple-50 transition"
                >
                  <td className="px-6 py-4 text-gray-800 font-medium">{fb.user}</td>
                  <td className="px-6 py-4 text-gray-700">{fb.message}</td>

                  <td className="px-6 py-4">
                    {replyId === fb._id ? (
                      <input
                        type="text"
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        className="border border-purple-300 rounded-xl px-3 py-1 focus:outline-none focus:ring-2 focus:ring-purple-400 w-full"
                      />
                    ) : fb.reply ? (
                      <span className="text-green-600 font-medium">{fb.reply}</span>
                    ) : (
                      <span className="text-gray-400 italic">No reply yet</span>
                    )}
                  </td>

                  <td className="px-6 py-4 text-center flex justify-center gap-2">
                    {replyId === fb._id ? (
                      <button
                        onClick={handleSaveReply}
                        className="bg-green-500 text-white px-3 py-1 rounded-xl hover:bg-green-600 transition"
                      >
                        Save
                      </button>
                    ) : (
                      <button
                        onClick={() => handleReply(fb._id, fb.reply)}
                        className="bg-blue-500 text-white px-3 py-1 rounded-xl hover:bg-blue-600 transition flex items-center gap-1"
                      >
                        <MessageCircle size={14} /> Reply
                      </button>
                    )}
                    <button
                      onClick={() => handleDelete(fb._id)}
                      className="bg-red-500 text-white px-3 py-1 rounded-xl hover:bg-red-600 transition flex items-center gap-1"
                    >
                      <Trash2 size={14} /> Delete
                    </button>
                  </td>
                </motion.tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default FeedbackCenter;
