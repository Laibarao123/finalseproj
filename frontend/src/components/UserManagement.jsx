
import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  Search,
  User,
  Edit3,
  Trash2,
  Filter,
  Plus,
  CheckCircle,
  XCircle,
  X,
} from "lucide-react";

const API_BASE = "http://localhost:4000/api/auth";

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterRole, setFilterRole] = useState("All");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editUser, setEditUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ✅ Fetch all users
  const fetchUsers = async () => {
    try {
      const res = await axios.get(`${API_BASE}/all`);
      if (res.data.success) {
        setUsers(res.data.users);
      } else {
        setUsers(res.data);
      }
    } catch (err) {
      console.error(err);
      setError("Failed to fetch users from backend.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // ✅ Delete user via API
  const handleDelete = async (id) => {
    if (window.confirm("Delete this user?")) {
      try {
        await axios.delete(`${API_BASE}/${id}`);
        setUsers(users.filter((u) => u._id !== id));
      } catch (err) {
        console.error(err);
        alert("Failed to delete user.");
      }
    }
  };

  // ✅ Toggle active status locally
  const toggleActive = (id) => {
    setUsers(
      users.map((u) => (u._id === id ? { ...u, active: !u.active } : u))
    );
  };

  // ✅ Add or Update user via API
  const handleAddUser = async (userData) => {
    try {
      if (editUser) {
        // Update user
        const res = await axios.put(`${API_BASE}/${editUser._id}`, userData);
        setUsers(users.map((u) => (u._id === editUser._id ? res.data : u)));
      } else {
        // Add new user (simulate ID locally if backend doesn't return it)
        const res = await axios.post(`${API_BASE}/add`, userData);
        setUsers([...users, res.data]);
      }
      setEditUser(null);
      setIsModalOpen(false);
    } catch (err) {
      console.error(err);
      alert("Failed to add/update user.");
    }
  };

  // ✅ Filtered users
  const filteredUsers = users.filter(
    (u) =>
      (filterRole === "All" || u.role?.toLowerCase() === filterRole.toLowerCase()) &&
      u.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // ✅ Stats
  const totalUsers = users.length;
  const adminCount = users.filter((u) => u.role?.toLowerCase() === "admin").length;
  const hostCount = users.filter((u) => u.role?.toLowerCase() === "host").length;
  const playerCount = users.filter((u) => u.role?.toLowerCase() === "player").length;

  if (loading)
    return (
      <div className="h-screen flex items-center justify-center text-purple-600 text-lg font-semibold">
        Loading users...
      </div>
    );

  if (error)
    return (
      <div className="h-screen flex items-center justify-center text-red-600 text-lg font-semibold">
        {error}
      </div>
    );

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "linear-gradient(180deg, #f9f5ff 0%, #efe5fa 50%, #e8dafa 100%)",
        padding: "2rem",
        fontFamily: "'Poppins', sans-serif",
      }}
    >
      {/* Header */}
      <header
        style={{
          display: "flex",
          justifyContent: "space-between",
          flexWrap: "wrap",
          alignItems: "center",
          marginBottom: "2rem",
        }}
      >
        <h1 style={{ color: "#6a1b9a", fontSize: "2rem", fontWeight: "700", marginBottom: "0.5rem" }}>
          👥 User Management
        </h1>

        <button
          onClick={() => {
            setEditUser(null);
            setIsModalOpen(true);
          }}
          style={{
            backgroundColor: "#8b5cf6",
            color: "white",
            fontWeight: "600",
            borderRadius: "12px",
            padding: "0.7rem 1.5rem",
            display: "flex",
            alignItems: "center",
            gap: "0.5rem",
            boxShadow: "0 6px 15px rgba(139, 92, 246, 0.3)",
          }}
        >
          <Plus size={18} /> Add User
        </button>
      </header>

      {/* Search & Filter */}
      <div className="flex flex-wrap justify-between gap-3 mb-6">
        <div className="flex items-center bg-white shadow px-3 py-2 rounded-xl w-full md:w-1/3">
          <Search size={18} className="text-purple-600 mr-2" />
          <input
            type="text"
            placeholder="Search users..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full outline-none text-gray-600"
          />
        </div>

        <div className="flex items-center bg-white shadow px-3 py-2 rounded-xl">
          <Filter size={18} className="text-purple-600 mr-2" />
          <select
            value={filterRole}
            onChange={(e) => setFilterRole(e.target.value)}
            className="outline-none text-gray-700 bg-transparent"
          >
            <option>All</option>
            <option>Admin</option>
            <option>Host</option>
            <option>Player</option>
          </select>
        </div>
      </div>

      {/* Stats */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: "1rem",
          marginBottom: "2rem",
        }}
      >
        <StatsCard label="Total Users" value={totalUsers} color="#7b1fa2" />
        <StatsCard label="Admins" value={adminCount} color="#8e24aa" />
        <StatsCard label="Hosts" value={hostCount} color="#ab47bc" />
        <StatsCard label="Players" value={playerCount} color="#ba68c8" />
      </div>

      {/* Table */}
      <UserTable
        users={filteredUsers}
        toggleActive={toggleActive}
        handleDelete={handleDelete}
        openEditModal={(user) => {
          setEditUser(user);
          setIsModalOpen(true);
        }}
      />

      {/* Modal */}
      {isModalOpen && (
        <UserFormModal
          onClose={() => {
            setIsModalOpen(false);
            setEditUser(null);
          }}
          onSubmit={handleAddUser}
          user={editUser}
        />
      )}
    </div>
  );
};

// Stats Card
const StatsCard = ({ label, value, color }) => (
  <div
    style={{
      background: "white",
      borderRadius: "16px",
      padding: "1.2rem",
      textAlign: "center",
      boxShadow: "0 6px 15px rgba(120, 80, 180, 0.1)",
      borderTop: `4px solid ${color}`,
    }}
  >
    <h3 style={{ color, fontWeight: "600", fontSize: "1.1rem" }}>{label}</h3>
    <p style={{ fontSize: "1.6rem", color: "#4a148c", fontWeight: "700" }}>{value}</p>
  </div>
);

// User Table
const UserTable = ({ users, toggleActive, handleDelete, openEditModal }) => (
  <div
    style={{
      background: "white",
      borderRadius: "20px",
      padding: "1rem 1.5rem",
      boxShadow: "0 6px 20px rgba(150, 100, 200, 0.1)",
      overflowX: "auto",
    }}
  >
    <table className="w-full">
      <thead>
        <tr className="text-left text-purple-700 border-b">
          <th className="py-3">#</th>
          <th className="py-3">Name</th>
          <th className="py-3">Email</th>
          <th className="py-3">Role</th>
          <th className="py-3">Status</th>
          <th className="py-3 text-right">Actions</th>
        </tr>
      </thead>
      <tbody>
        {users.map((user, idx) => (
          <tr key={user._id} className="border-b hover:bg-purple-50 transition">
            <td className="py-3">{idx + 1}</td>
            <td className="py-3 flex items-center gap-2">
              <User size={18} className="text-purple-500" /> {user.name}
            </td>
            <td className="py-3 text-gray-600">{user.email}</td>
            <td className="py-3">
              <span
                className="px-3 py-1 rounded-full text-white text-sm font-semibold"
                style={{
                  backgroundColor:
                    user.role?.toLowerCase() === "admin"
                      ? "#6a1b9a"
                      : user.role?.toLowerCase() === "host"
                      ? "#8e24aa"
                      : "#ba68c8",
                }}
              >
                {user.role}
              </span>
            </td>
            <td className="py-3">
              {user.active ? (
                <span className="text-green-600 flex items-center gap-1">
                  <CheckCircle size={16} /> Active
                </span>
              ) : (
                <span className="text-red-600 flex items-center gap-1">
                  <XCircle size={16} /> Inactive
                </span>
              )}
            </td>
            <td className="py-3 text-right flex justify-end gap-3">
              <button
                onClick={() => openEditModal(user)}
                className="text-purple-600 hover:text-purple-800"
              >
                <Edit3 size={18} />
              </button>
              <button
                onClick={() => toggleActive(user._id)}
                className="text-green-600 hover:text-green-800"
              >
                {user.active ? <XCircle size={18} /> : <CheckCircle size={18} />}
              </button>
              <button
                onClick={() => handleDelete(user._id)}
                className="text-red-600 hover:text-red-800"
              >
                <Trash2 size={18} />
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
    {users.length === 0 && (
      <p className="text-center text-gray-500 py-6">
        No users found matching your criteria.
      </p>
    )}
  </div>
);

// Modal
const UserFormModal = ({ onClose, onSubmit, user }) => {
  const [formData, setFormData] = useState(
    user || { name: "", email: "", role: "Player", active: true }
  );

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email) {
      alert("Please fill all fields!");
      return;
    }
    onSubmit(formData);
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.4)",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        zIndex: 1000,
      }}
    >
      <div
        style={{
          background: "white",
          borderRadius: "20px",
          width: "95%",
          maxWidth: "400px",
          padding: "2rem",
          boxShadow: "0 8px 25px rgba(0,0,0,0.2)",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            marginBottom: "1.5rem",
          }}
        >
          <h2 style={{ color: "#6a1b9a", fontWeight: "700", fontSize: "1.3rem" }}>
            {user ? "Edit User" : "Add New User"}
          </h2>
          <button onClick={onClose}>
            <X size={20} className="text-gray-600 hover:text-red-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="text-gray-700 text-sm">Full Name</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Enter user name"
              className="w-full border rounded-lg px-3 py-2 mt-1 focus:ring-2 focus:ring-purple-300 outline-none"
            />
          </div>

          <div>
            <label className="text-gray-700 text-sm">Email Address</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter email"
              className="w-full border rounded-lg px-3 py-2 mt-1 focus:ring-2 focus:ring-purple-300 outline-none"
            />
          </div>

          <div>
            <label className="text-gray-700 text-sm">Role</label>
            <select
              name="role"
              value={formData.role}
              onChange={handleChange}
              className="w-full border rounded-lg px-3 py-2 mt-1 focus:ring-2 focus:ring-purple-300 outline-none"
            >
              <option>Admin</option>
              <option>Host</option>
              <option>Player</option>
            </select>
          </div>

          <div className="flex justify-end gap-3 mt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-md bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-md bg-purple-600 hover:bg-purple-700 text-white font-semibold"
            >
              {user ? "Update" : "Add"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UserManagement;


















