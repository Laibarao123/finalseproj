import React, { useEffect, useState } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Legend,
  CartesianGrid,
} from "recharts";
import {
  Download,
  Filter,
  Users,
  Clock,
  BarChart3,
  Award,
} from "lucide-react";

const ReportsDashboard = () => {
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
        console.error("❌ Error fetching reports:", err);
        setError("Failed to load reports data");
      } finally {
        setLoading(false);
      }
    };
    fetchResults();
  }, []);

  // ---------- EXPORT FUNCTIONALITY ----------
  const exportToPDF = () => {
    // Create a printable version of the dashboard
    const printContent = document.getElementById('reports-dashboard');
    const originalContents = document.body.innerHTML;
    
    document.body.innerHTML = printContent.innerHTML;
    window.print();
    document.body.innerHTML = originalContents;
    window.location.reload();
  };

  const exportToCSV = () => {
    // Prepare CSV data
    const csvHeaders = ["Participant Name", "Quiz Title", "Category", "Score", "Date"];
    const csvData = uniqueResults.map(result => [
      result.name,
      result.quizTitle,
      result.category || "Other",
      `${result.score}%`,
      new Date(result.createdAt).toLocaleDateString()
    ]);

    const csvContent = [
      csvHeaders.join(","),
      ...csvData.map(row => row.join(","))
    ].join("\n");

    // Create and download CSV file
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `quiz-reports-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  };

  const exportToExcel = () => {
    // For Excel export, we'll use the same CSV method but with .xlsx extension
    // In a real application, you might want to use a library like SheetJS
    exportToCSV(); // Fallback to CSV for now
  };

  const handleExport = (format) => {
    switch (format) {
      case 'pdf':
        exportToPDF();
        break;
      case 'csv':
        exportToCSV();
        break;
      case 'excel':
        exportToExcel();
        break;
      default:
        exportToPDF();
    }
  };

  if (loading)
    return (
      <div className="text-center text-purple-700 mt-20 text-lg">
        Loading reports...
      </div>
    );

  if (error)
    return (
      <div className="text-center text-red-500 mt-20 text-lg">{error}</div>
    );

  // ---------- ANALYTICS ----------
  const uniqueResults = Array.from(
    new Map(
      results
        .sort((a, b) => b.score - a.score)
        .map((r) => [r.name + r.quizTitle, r])
    ).values()
  );

  const totalQuizzes = new Set(uniqueResults.map((r) => r.quizTitle)).size;
  const totalParticipants = new Set(uniqueResults.map((r) => r.name)).size;
  const avgScore =
    uniqueResults.reduce((sum, r) => sum + r.score, 0) /
    (uniqueResults.length || 1);
  const avgDuration = "15 mins";

  const quizSummary = [
    { title: "Total Quizzes", value: totalQuizzes, icon: <BarChart3 size={22} /> },
    { title: "Total Participants", value: totalParticipants, icon: <Users size={22} /> },
    { title: "Avg Score", value: `${avgScore.toFixed(1)}%`, icon: <Award size={22} /> },
    { title: "Avg Duration", value: avgDuration, icon: <Clock size={22} /> },
  ];

  // ---------- Top Quizzes ----------
  const quizScores = {};
  uniqueResults.forEach((r) => {
    if (!quizScores[r.quizTitle]) quizScores[r.quizTitle] = [];
    quizScores[r.quizTitle].push(r.score);
  });
  const topQuizzes = Object.entries(quizScores)
    .map(([name, scores]) => ({
      name,
      avg: (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1),
    }))
    .sort((a, b) => b.avg - a.avg)
    .slice(0, 5);

  // ---------- Score Trend ----------
  const scoreTrendData = [
    { month: "Jan", avgScore: 72 },
    { month: "Feb", avgScore: 75 },
    { month: "Mar", avgScore: 81 },
    { month: "Apr", avgScore: 79 },
    { month: "May", avgScore: 83 },
    { month: "Jun", avgScore: 85 },
  ];

  // ---------- Category Distribution ----------
  const categoryCounts = {};
  results.forEach((r) => {
    const cat = r.category || "Other";
    categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
  });
  const categoryData = Object.entries(categoryCounts).map(([name, value]) => ({
    name,
    value,
  }));

  // ---------- Participant Insights ----------
  const participantMap = {};
  uniqueResults.forEach((r) => {
    if (!participantMap[r.name])
      participantMap[r.name] = { name: r.name, quizzes: 0, totalScore: 0 };
    participantMap[r.name].quizzes++;
    participantMap[r.name].totalScore += r.score;
  });
  const participantData = Object.values(participantMap)
    .map((p) => ({
      ...p,
      avgScore: (p.totalScore / p.quizzes).toFixed(1),
    }))
    .sort((a, b) => b.avgScore - a.avgScore)
    .slice(0, 5)
    .map((p, i) => ({ ...p, rank: i + 1 }));

  const COLORS = ["#7C3AED", "#A78BFA", "#C4B5FD", "#E9D5FF", "#DDD6FE"];

  return (
    <motion.div
      id="reports-dashboard"
      className="p-6 min-h-screen bg-gradient-to-br from-white to-purple-50 text-gray-800"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-purple-700">
          Reports Dashboard
        </h1>
        <div className="flex gap-3">
          <button className="flex items-center gap-2 border border-purple-300 text-purple-700 hover:bg-purple-100 px-4 py-2 rounded-lg font-medium transition">
            <Filter size={16} /> Filters
          </button>
          
          {/* Export Dropdown */}
          <div className="relative group">
            <button className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg font-medium transition">
              <Download size={16} /> Export Report
            </button>
            
            {/* Dropdown Menu */}
            <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-lg shadow-lg border border-purple-100 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-10">
              <button
                onClick={() => handleExport('pdf')}
                className="w-full text-left px-4 py-3 hover:bg-purple-50 text-gray-700 rounded-t-lg flex items-center gap-2"
              >
                📄 Export as PDF
              </button>
              <button
                onClick={() => handleExport('csv')}
                className="w-full text-left px-4 py-3 hover:bg-purple-50 text-gray-700 flex items-center gap-2"
              >
                📊 Export as CSV
              </button>
              <button
                onClick={() => handleExport('excel')}
                className="w-full text-left px-4 py-3 hover:bg-purple-50 text-gray-700 rounded-b-lg flex items-center gap-2"
              >
                📈 Export as Excel
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Rest of your existing JSX remains the same */}
      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {quizSummary.map((item, idx) => (
          <div
            key={idx}
            className="bg-white shadow-md border border-purple-100 rounded-2xl p-4 hover:shadow-lg transition-all flex justify-between items-center"
          >
            <div>
              <p className="text-sm text-gray-500">{item.title}</p>
              <h2 className="text-2xl font-bold text-purple-700 mt-1">
                {item.value}
              </h2>
            </div>
            <div className="text-purple-600 bg-purple-100 p-3 rounded-xl">
              {item.icon}
            </div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-10">
        {/* Line Chart */}
        <div className="p-4 bg-white border border-purple-100 rounded-2xl shadow-md">
          <h2 className="text-lg font-semibold text-purple-700 mb-3">
            Average Score Trend
          </h2>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={scoreTrendData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis domain={[60, 100]} />
              <Tooltip />
              <Legend />
              <Line
                type="monotone"
                dataKey="avgScore"
                stroke="#7C3AED"
                strokeWidth={3}
                dot={{ r: 5 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Top Quizzes */}
        <div className="p-4 bg-white border border-purple-100 rounded-2xl shadow-md">
          <h2 className="text-lg font-semibold text-purple-700 mb-3">
            Top Performing Quizzes
          </h2>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={topQuizzes}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="avg" fill="#A78BFA" radius={[5, 5, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Category + Accuracy */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-10">
        <div className="p-4 bg-white border border-purple-100 rounded-2xl shadow-md">
          <h2 className="text-lg font-semibold text-purple-700 mb-3">
            Category Distribution
          </h2>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={categoryData}
                cx="50%"
                cy="50%"
                outerRadius={90}
                label={({ name, percent }) =>
                  `${name} ${(percent * 100).toFixed(0)}%`
                }
                dataKey="value"
              >
                {categoryData.map((entry, index) => (
                  <Cell key={index} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Participant Table */}
        <div className="p-4 bg-white border border-purple-100 rounded-2xl shadow-md">
          <h2 className="text-lg font-semibold text-purple-700 mb-4">
            Top Participants
          </h2>
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm text-gray-700">
              <thead className="bg-purple-100 text-purple-700">
                <tr>
                  <th className="py-2 px-4 text-left">Name</th>
                  <th className="py-2 px-4 text-left">Quizzes</th>
                  <th className="py-2 px-4 text-left">Avg Score</th>
                  <th className="py-2 px-4 text-left">Rank</th>
                </tr>
              </thead>
              <tbody>
                {participantData.map((p) => (
                  <tr key={p.name} className="border-b hover:bg-purple-50">
                    <td className="py-2 px-4">{p.name}</td>
                    <td className="py-2 px-4">{p.quizzes}</td>
                    <td className="py-2 px-4">{p.avgScore}%</td>
                    <td className="py-2 px-4 font-semibold text-purple-700">
                      #{p.rank}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* AI Insights */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          "Your average quiz score improved by 8% this month.",
          "Tech and Science categories are most popular.",
          "Participant engagement increased by 10%.",
        ].map((msg, idx) => (
          <motion.div
            key={idx}
            whileHover={{ scale: 1.03 }}
            className="bg-gradient-to-r from-purple-100 to-white border border-purple-200 p-4 rounded-xl shadow-sm text-gray-700"
          >
            💡 {msg}
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
};

export default ReportsDashboard;

