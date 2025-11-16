import React from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Home,
  Users,
  Megaphone,
  Activity,
  ShieldCheck,
  Download,
  Briefcase,
  MessageSquare,
  Settings,
  BarChart2,
  BarChart3,
  FileText,
  ClipboardList,
} from "lucide-react";
import ReportsDashboard from "./ReportsDashboard";

const sidebarItems = [
  { name: "Dashboard", icon: <Home />, path: "/admindashbord" },
  { name: "User Management", icon: <Users />, path: "/UserManagement" },
  { name: "Announcement Manager", icon: <Megaphone />, path: "/AnnouncementManager" },
    { name: "Reports Dashboard", icon: <BarChart3 />, path: "/ReportsDashboard" },
  { name: "Activity Logs", icon: <Activity />, path: "/ActivityLogs" },
  { name: "Content Moderation", icon: <ShieldCheck />, path: "/ContentModeration" },
  { name: "Role Management", icon: <Briefcase />, path: "/RoleManagement" },
  { name: "Feedback Center", icon: <MessageSquare />, path: "/FeedbackCenter" },

  { name: "Export Center", icon: <Download size={20} />, path: "/ExportCenter" },  
  { name: "Settings", icon: <Settings />, path: "/Settings" },
];

const AdminDashboardLayout = ({ children }) => {
  const location = useLocation();

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Sidebar */}
      <aside className="w-64 bg-purple-800 text-white flex flex-col shadow-lg">
        {/* Sidebar Header */}
        <div className="text-center py-6 font-bold text-2xl tracking-wide border-b border-white/20 bg-gradient-to-b from-purple-900 to-purple-800">
          Quiz Arena Admin
        </div>

        {/* Sidebar Navigation */}
        <nav className="flex-1 overflow-y-auto mt-4">
          {sidebarItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-6 py-3 text-lg font-medium rounded-lg mx-2 my-1 transition-all duration-300
                  ${
                    isActive
                      ? "bg-white text-purple-800 shadow-md"
                      : "text-white hover:bg-white hover:text-purple-800 hover:shadow-md"
                  }`}
              >
                {React.cloneElement(item.icon, { size: 20 })}
                {item.name}
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8 bg-gray-50">
        <header className="mb-8">
          <h1 className="text-4xl font-extrabold text-purple-800">Admin Dashboard</h1>
          <p className="text-gray-700 mt-2">
            Manage users, announcements, reports, and system configurations all from one centralized dashboard.
          </p>
        </header>

        {/* Reports Section */}
        <ReportsDashboard />

        {/* Dynamic Page Content */}
        <div>{children}</div>
      </main>
    </div>
  );
};

export default AdminDashboardLayout;
