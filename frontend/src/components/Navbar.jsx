





import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { UserCircle2, Bell } from "lucide-react";
import quizArenaLogo from "../assets/quizarena-logo.png"; // 🆕 Import your logo

const Navbar = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  useEffect(() => {
    const storedUser = localStorage.getItem("currentUser");
    if (storedUser) setUser(JSON.parse(storedUser));
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("currentUser");
    setUser(null);
    navigate("/login");
  };

  const getInitials = (name = "User") =>
    name
      .split(" ")
      .map((n) => n[0]?.toUpperCase())
      .join("")
      .slice(0, 2);

  return (
    <nav className="w-full fixed top-0 left-0 z-50 shadow-xl bg-gradient-to-r from-[#0A0A1F] via-[#1E003E] to-[#0A0A1F] border-b border-[#8B5CF6]/30 backdrop-blur-lg">
      <div className="max-w-7xl mx-auto flex justify-between items-center px-6 py-3 text-white">

        {/* 🟣 Logo Section */}
        <div
          className="flex items-center space-x-3 cursor-pointer"
          onClick={() => navigate("/")}
        >
          <img
            src={quizArenaLogo}
            alt="QuizArena Logo"
            className="h-10 w-auto drop-shadow-[0_0_8px_#A855F7] hover:scale-105 transition-transform duration-300"
          />
          <span className="hidden md:inline text-xl font-bold tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-[#C084FC] to-[#F472B6]">
            QuizArena
          </span>
        </div>

        {/* 🧭 Navigation Links */}
        <ul className="hidden md:flex space-x-10 text-[1.05rem] font-bold font-[Poppins]">
          {[
            { name: "Home", path: "/" },
            { name: "Join Quiz", path: "/player" },
            { name: "Achievements", path: "/Achievements" },
            { name: "Quiz History", path: "/QuizHistoryPlayer" },
            { name: "Leaderboard", path: "/leaderboard" },
            { name: "Feedback", path: "/playerFeedback" },
          ].map((item, i) => (
            <li key={i} className="relative group">
              <Link
                to={item.path}
                className="text-gray-100 hover:text-transparent bg-clip-text bg-gradient-to-r from-[#7C3AED] to-[#F472B6] transition-all duration-300"
              >
                {item.name}
              </Link>
              <span className="absolute left-0 -bottom-1 w-0 h-1 bg-gradient-to-r from-[#7C3AED] to-[#F472B6] group-hover:w-full transition-all duration-500 rounded"></span>
            </li>
          ))}

          {!user && (
            <li className="relative group">
              <Link
                to="/login"
                className="text-gray-100 hover:text-transparent bg-clip-text bg-gradient-to-r from-[#7C3AED] to-[#F472B6] transition-all duration-300"
              >
                Login / Signup
              </Link>
              <span className="absolute left-0 -bottom-1 w-0 h-1 bg-gradient-to-r from-[#7C3AED] to-[#F472B6] group-hover:w-full transition-all duration-500 rounded"></span>
            </li>
          )}
        </ul>

        {/* ⚙️ Right Actions */}
        <div className="hidden md:flex items-center space-x-4 relative">
          <button
            onClick={() => navigate("/host")}
            className="px-5 py-2 rounded-lg font-bold bg-gradient-to-r from-[#7C3AED] to-[#EC4899] hover:from-[#9333EA] hover:to-[#F472B6] transition duration-300 shadow-lg hover:shadow-xl"
          >
            Host Mode
          </button>

          <button
            onClick={() => navigate("/admindashbord")}
            className="px-5 py-2 rounded-lg font-bold bg-gradient-to-r from-[#1E40AF] to-[#7C3AED] hover:from-[#3B82F6] hover:to-[#9333EA] transition duration-300 shadow-lg hover:shadow-xl"
          >
            Admin
          </button>

          {user && (
            <button
              onClick={() => navigate("PlayerNotifications")}
              title="View Notifications"
              className="relative p-2 rounded-full bg-gradient-to-r from-[#7C3AED] to-[#EC4899] hover:from-[#9333EA] hover:to-[#F472B6] transition duration-300 shadow-md hover:shadow-xl"
            >
              <Bell size={22} className="text-white" />
            </button>
          )}

          {user && (
            <div className="relative">
              <div
                className="w-10 h-10 flex items-center justify-center rounded-full bg-gradient-to-r from-[#7C3AED] to-[#EC4899] text-white font-bold cursor-pointer hover:scale-110 transition-transform border border-white/20"
                onClick={() => setShowProfileMenu((prev) => !prev)}
                title="Profile Menu"
              >
                {user.avatar ? (
                  <img
                    src={user.avatar}
                    alt="Avatar"
                    className="w-10 h-10 rounded-full object-cover"
                  />
                ) : (
                  getInitials(user.name || user.email) || <UserCircle2 size={26} />
                )}
              </div>

              {showProfileMenu && (
                <div className="absolute right-0 mt-3 w-48 bg-[#1A1A2E] border border-[#7C3AED]/30 rounded-xl shadow-2xl text-sm overflow-hidden animate-fade-in z-50">
                  <Link
                    to="/ProfileCustomization"
                    className="block px-4 py-3 text-gray-200 hover:bg-[#2A2A4E] transition"
                    onClick={() => setShowProfileMenu(false)}
                  >
                    ⚙️ Profile Customization
                  </Link>
                  <Link
                    to="/Achievements"
                    className="block px-4 py-3 text-gray-200 hover:bg-[#2A2A4E] transition"
                    onClick={() => setShowProfileMenu(false)}
                  >
                    🏆 My Achievements
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-4 py-3 text-red-400 hover:bg-[#3A003E] transition"
                  >
                    🚪 Logout
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* 📱 Mobile Menu */}
        <div className="md:hidden">
          <button className="text-3xl focus:outline-none text-[#A78BFA] hover:text-[#F472B6] transition duration-300">
            ☰
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
