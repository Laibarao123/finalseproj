import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  Megaphone,
  RefreshCw,
  Loader2,
  Trash2,
  Filter,
} from "lucide-react";

const API_URL = "http://localhost:4000/api/announcements";

const AnnouncementHost = () => {
  const [announcements, setAnnouncements] = useState([]);
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // 🔹 Fetch announcements from backend
  const fetchAnnouncements = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await axios.get(API_URL);
      const data = res.data.data || res.data;

      // Normalize API data
      const mapped = data.map((a) => ({
        id: a._id,
        title: a.title || "Untitled Announcement",
        message: a.message || "No message provided.",
        category: a.category || "General",
        createdAt: new Date(a.createdAt).toLocaleString(),
      }));

      setAnnouncements(mapped);
    } catch (err) {
      console.error(err);
      setError("Failed to load announcements. Check backend connection.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  // 🔹 Filter logic
  const filteredAnnouncements =
    filter === "All"
      ? announcements
      : announcements.filter(
          (a) => a.category.toLowerCase() === filter.toLowerCase()
        );

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-2">
          <Megaphone className="w-6 h-6 text-purple-600" />
          Announcement Host
        </h1>
        <button
          onClick={fetchAnnouncements}
          className="flex items-center gap-2 bg-purple-100 text-purple-700 px-4 py-2 rounded-xl hover:bg-purple-200"
        >
          <RefreshCw className="w-4 h-4" /> Refresh
        </button>
      </div>

      {/* Loading & Error States */}
      {loading && (
        <div className="flex justify-center items-center h-48 text-purple-600 text-lg font-semibold">
          <Loader2 className="animate-spin mr-2" /> Loading Announcements...
        </div>
      )}
      {error && (
        <div className="bg-red-100 text-red-700 text-center px-4 py-3 mb-4 rounded-xl">
          {error}
        </div>
      )}

      {/* Summary Cards */}
      {!loading && !error && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
          <div className="p-4 bg-white rounded-xl shadow text-center">
            <h3 className="text-sm text-gray-500">Total Announcements</h3>
            <p className="text-2xl font-bold text-purple-600">
              {announcements.length}
            </p>
          </div>
          <div className="p-4 bg-white rounded-xl shadow text-center">
            <h3 className="text-sm text-gray-500">Latest Announcement</h3>
            <p className="text-lg text-gray-800">
              {announcements[0]
                ? announcements[0].createdAt
                : "No announcements yet"}
            </p>
          </div>
          <div className="p-4 bg-white rounded-xl shadow text-center">
            <h3 className="text-sm text-gray-500">Categories</h3>
            <p className="text-2xl font-bold text-purple-600">
              {new Set(announcements.map((a) => a.category)).size}
            </p>
          </div>
        </div>
      )}

      {/* Filter Buttons */}
      {!loading && !error && announcements.length > 0 && (
        <div className="flex items-center justify-between mb-4">
          <div className="flex gap-3 flex-wrap">
            {["All", ...new Set(announcements.map((a) => a.category))].map(
              (cat) => (
                <button
                  key={cat}
                  onClick={() => setFilter(cat)}
                  className={`px-4 py-2 rounded-xl text-sm font-medium ${
                    filter === cat
                      ? "bg-purple-600 text-white"
                      : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                  }`}
                >
                  {cat}
                </button>
              )
            )}
          </div>
          <button className="flex items-center gap-2 text-gray-600 hover:text-purple-600">
            <Filter className="w-4 h-4" /> Filter
          </button>
        </div>
      )}

      {/* Announcement List */}
      {!loading && !error && (
        <div className="space-y-4">
          {filteredAnnouncements.length > 0 ? (
            filteredAnnouncements.map((a) => (
              <div
                key={a.id}
                className="flex items-start gap-4 p-4 rounded-xl bg-white shadow-sm border-l-4 border-purple-600"
              >
                <Megaphone className="w-6 h-6 mt-1 text-purple-600" />
                <div className="flex-1">
                  <h4 className="font-semibold text-gray-800">{a.title}</h4>
                  <p className="text-sm text-gray-600">{a.message}</p>
                  <span className="text-xs text-gray-400">{a.createdAt}</span>
                </div>
                <button
                  onClick={() =>
                    setAnnouncements(
                      announcements.filter((item) => item.id !== a.id)
                    )
                  }
                  className="p-2 rounded-lg bg-red-100 text-red-700 hover:bg-red-200"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          ) : (
            <p className="text-center text-gray-500 mt-10">
              No announcements found.
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export default AnnouncementHost;
