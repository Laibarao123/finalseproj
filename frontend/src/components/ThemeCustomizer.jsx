import React, { useState, useEffect } from "react";
import axios from "axios";

const API_BASE = "http://localhost:4000/api/theme";

const ThemeCustomizer = () => {
  const [theme, setTheme] = useState({
    accentColor: "#8b5cf6",
    backgroundColor: "#f5f5f5",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  // Fetch current theme
  useEffect(() => {
    const fetchTheme = async () => {
      try {
        const res = await axios.get(API_BASE);
        if (res.data.success) {
          setTheme(res.data.theme);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchTheme();
  }, []);

  // Handle color change
  const handleChange = (e) => {
    const { name, value } = e.target;
    setTheme((prev) => ({ ...prev, [name]: value }));
  };

  // Save theme
  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await axios.post(`${API_BASE}/save`, theme);
      if (res.data.success) {
        setMessage("Theme saved successfully!");
        setTimeout(() => setMessage(""), 3000);
      }
    } catch (err) {
      console.error(err);
      setMessage("Failed to save theme.");
      setTimeout(() => setMessage(""), 3000);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen text-purple-600 text-lg font-semibold">
        Loading theme...
      </div>
    );
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: theme.backgroundColor,
        padding: "50px 20px",
        fontFamily: "'Poppins', sans-serif",
      }}
    >
      <div
        style={{
          maxWidth: "600px",
          margin: "0 auto",
          background: "#fff",
          borderRadius: "25px",
          padding: "40px",
          boxShadow: "0 15px 35px rgba(0,0,0,0.1)",
        }}
      >
        <h1
          style={{
            textAlign: "center",
            fontSize: "2.5rem",
            fontWeight: "700",
            color: theme.accentColor,
            marginBottom: "50px",
          }}
        >
          🎨 Theme Customizer
        </h1>

        {/* Accent Color */}
        <div style={inputGroupStyle}>
          <label style={labelStyle}>Dashboard Accent Color</label>
          <input
            type="color"
            name="accentColor"
            value={theme.accentColor}
            onChange={handleChange}
            style={colorInputStyle}
          />
          <span>{theme.accentColor}</span>
        </div>

        {/* Background Color */}
        <div style={inputGroupStyle}>
          <label style={labelStyle}>Dashboard Background Color</label>
          <input
            type="color"
            name="backgroundColor"
            value={theme.backgroundColor}
            onChange={handleChange}
            style={colorInputStyle}
          />
          <span>{theme.backgroundColor}</span>
        </div>

        <div style={{ textAlign: "center", marginTop: "40px" }}>
          <button
            onClick={handleSave}
            disabled={saving}
            style={{
              ...saveBtnStyle,
              backgroundColor: theme.accentColor,
            }}
          >
            {saving ? "Saving..." : "Save Theme"}
          </button>
        </div>

        {message && (
          <p style={{ textAlign: "center", marginTop: "20px", color: theme.accentColor }}>
            {message}
          </p>
        )}
      </div>
    </div>
  );
};

// Styles
const inputGroupStyle = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  marginBottom: "30px",
};

const labelStyle = {
  fontWeight: "600",
  fontSize: "1rem",
  color: "#4a148c",
};

const colorInputStyle = {
  width: "50px",
  height: "50px",
  border: "none",
  cursor: "pointer",
  borderRadius: "8px",
};

const saveBtnStyle = {
  padding: "15px 50px",
  fontSize: "1.1rem",
  color: "#fff",
  border: "none",
  borderRadius: "12px",
  cursor: "pointer",
  fontWeight: "600",
  boxShadow: "0 8px 20px rgba(139,92,246,0.35)",
  transition: "all 0.3s ease",
};

export default ThemeCustomizer;
