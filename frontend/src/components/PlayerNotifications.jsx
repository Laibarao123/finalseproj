import React, { useEffect, useState } from "react";
import { Bell } from "lucide-react";

const API_URL = "http://localhost:4000/api/notifications";

const PlayerNotifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  // 🟢 Fetch all notifications from backend
  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const res = await fetch(API_URL);
        const data = await res.json();
        if (data.success) {
          setNotifications(data.notifications);
        }
      } catch (err) {
        console.error("❌ Error fetching notifications:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchNotifications();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64 text-purple-500 text-lg font-semibold">
        Loading Notifications...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-indigo-50 p-8">
      <div className="flex items-center gap-3 mb-8">
        <Bell className="text-purple-600 w-7 h-7" />
        <h2 className="text-2xl font-bold text-purple-700">Player Notifications</h2>
      </div>

      {notifications.length === 0 ? (
        <div className="text-center text-gray-500 mt-12">
          <Bell className="mx-auto mb-4 text-gray-400 w-10 h-10" />
          No notifications yet. Stay tuned!
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {notifications.map((notif) => (
            <div
              key={notif._id}
              className="bg-white shadow-md rounded-2xl p-6 border border-purple-100 hover:shadow-lg transition transform hover:-translate-y-1"
            >
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-lg font-semibold text-purple-700">
                  {notif.title}
                </h3>
              </div>
              <p className="text-gray-700 mb-3">{notif.message}</p>
              {notif.createdAt && (
                <p className="text-sm text-gray-400">
                  📅 {new Date(notif.createdAt).toLocaleString()}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default PlayerNotifications;