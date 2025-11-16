import React from "react";
import axios from "axios";

const ExportCenter = () => {
  // Download handler
  const handleDownload = async (type, format) => {
    try {
      let data;

      // Fetch data dynamically based on type
      switch (type) {
        case "users":
          data = await fetchData("http://localhost:4000/api/auth/all");
          break;
        case "quizzes":
          data = await fetchData("http://localhost:4000/api/quiz/");
          break;
        case "results":
          data = await fetchData("http://localhost:4000/api/results/all");
          break;
        default:
          data = [];
      }

      if (!data || !data.length) {
        alert("No data available for download.");
        return;
      }

      // Trigger download
      format === "json"
        ? downloadJSON(data, `${type}.json`)
        : downloadCSV(data, `${type}.csv`);
    } catch (err) {
      console.error(err);
      alert("Error fetching data.");
    }
  };

  // Fetch data helper
  const fetchData = async (url) => {
    const res = await axios.get(url);
    if (res.data.success !== false) return res.data.users || res.data.quizzes || res.data.results || [];
    return [];
  };

  // Download JSON
  const downloadJSON = (data, filename) => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
  };

  // Download CSV
  const downloadCSV = (data, filename) => {
    const keys = Object.keys(data[0]);
    const csvRows = [
      keys.join(","), // header
      ...data.map(row => keys.map(k => `"${row[k]}"`).join(",")),
    ];
    const csvString = csvRows.join("\n");
    const blob = new Blob([csvString], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        padding: "50px 20px",
        background: "linear-gradient(135deg, #f5ebff 0%, #e0d4f7 100%)",
        display: "flex",
        justifyContent: "center",
        alignItems: "flex-start",
        fontFamily: "'Poppins', sans-serif",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "900px",
          background: "#fff",
          borderRadius: "25px",
          padding: "40px",
          boxShadow: "0 15px 35px rgba(0,0,0,0.1)",
        }}
      >
        <h1
          style={{
            textAlign: "center",
            color: "#6a1b9a",
            fontSize: "2.5rem",
            marginBottom: "50px",
            fontWeight: "700",
          }}
        >
          📤 Backup & Export Center
        </h1>

        <Section title="Users" type="users" handleDownload={handleDownload} />
        <Section title="Quizzes" type="quizzes" handleDownload={handleDownload} />
        <Section title="Results" type="results" handleDownload={handleDownload} />
      </div>
    </div>
  );
};

// Reusable Section
const Section = ({ title, type, handleDownload }) => (
  <div
    style={{
      marginBottom: "40px",
      padding: "30px",
      borderRadius: "20px",
      backgroundColor: "#f9f5ff",
      boxShadow: "0 8px 25px rgba(139,92,246,0.1)",
      transition: "transform 0.2s",
    }}
    onMouseEnter={(e) => (e.currentTarget.style.transform = "scale(1.02)")}
    onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
  >
    <h2
      style={{
        marginBottom: "25px",
        color: "#7b1fa2",
        fontSize: "1.5rem",
        fontWeight: "600",
      }}
    >
      {title}
    </h2>
    <div style={{ display: "flex", gap: "20px", flexWrap: "wrap" }}>
      <button onClick={() => handleDownload(type, "csv")} style={purpleBtnStyle}>
        Download CSV
      </button>
      <button onClick={() => handleDownload(type, "json")} style={purpleBtnStyle}>
        Download JSON
      </button>
    </div>
  </div>
);

// Modern Purple Button
const purpleBtnStyle = {
  padding: "15px 35px",
  fontSize: "1rem",
  backgroundColor: "#8b5cf6",
  color: "#fff",
  border: "none",
  borderRadius: "10px",
  cursor: "pointer",
  fontWeight: "600",
  transition: "all 0.3s ease",
  boxShadow: "0 6px 15px rgba(139,92,246,0.3)",
};

export default ExportCenter;
