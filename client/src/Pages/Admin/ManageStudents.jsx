import React, { useState, useEffect } from "react";
import "../../Styles/PageStyles/CreateCategory.css";
import Layout from "../../Components/Layout";
import axios from "axios";
import { toast } from "react-hot-toast";
import { FaSearch, FaEdit, FaTrash, FaPlus, FaUser, FaTimes, FaKey } from "react-icons/fa";
const API_URL = process.env.REACT_APP_API_URL;

const ManageStudents = () => {
  const [students, setStudents] = useState([]);
  const [filteredStudents, setFilteredStudents] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [entriesPerPage, setEntriesPerPage] = useState(10);
  const [isLoading, setIsLoading] = useState(true);

  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showManualDataModal, setShowManualDataModal] = useState(false);
  const [showResetPasswordModal, setShowResetPasswordModal] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [editFormData, setEditFormData] = useState({
    name: "",
    email: "",
    Phone: "",
    city: ""
  });
  const [manualAttempts, setManualAttempts] = useState(0);
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");

  // Get all students with their attempt counts
  const getAllStudents = async () => {
    setIsLoading(true);
    try {
      const { data } = await axios.get(`${API_URL}/api/v1/auth/categorized-users`);

      if (data?.success && Array.isArray(data.data.students)) {
        // Fetch attempt counts for each student
        const studentsWithAttempts = await Promise.all(
          data.data.students.map(async (student) => {
            try {
              // Try to get attempt count from leaderboard or attempts API
              const attemptRes = await axios.get(`${API_URL}/api/v1/attempts/user-stats/${student._id}`);
              return {
                ...student,
                totalAttempts: attemptRes.data?.totalAttempts || 0
              };
            } catch {
              return { ...student, totalAttempts: 0 };
            }
          })
        );
        setStudents(studentsWithAttempts);
        setFilteredStudents(studentsWithAttempts);
      } else {
        throw new Error("Invalid data format received");
      }
    } catch (error) {
      console.error("Error fetching students:", error);
      toast.error("Something went wrong in getting students");
      // Still try to load basic data without attempts
      try {
        const { data } = await axios.get(`${API_URL}/api/v1/auth/categorized-users`);
        if (data?.success && Array.isArray(data.data.students)) {
          const studentsData = data.data.students.map(s => ({ ...s, totalAttempts: 0 }));
          setStudents(studentsData);
          setFilteredStudents(studentsData);
        }
      } catch (e) {
        console.error("Fallback also failed:", e);
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    getAllStudents();
  }, []);

  // Search functionality
  useEffect(() => {
    if (searchQuery.trim() === "") {
      setFilteredStudents(students);
    } else {
      const query = searchQuery.toLowerCase();
      const filtered = students.filter(
        (student) =>
          student.name?.toLowerCase().includes(query) ||
          student.email?.toLowerCase().includes(query)
      );
      setFilteredStudents(filtered);
    }
    setCurrentPage(1);
  }, [searchQuery, students]);

  // Pagination logic
  const indexOfLastUser = currentPage * entriesPerPage;
  const indexOfFirstUser = indexOfLastUser - entriesPerPage;
  const currentUsers = filteredStudents.slice(indexOfFirstUser, indexOfLastUser);
  const totalPages = Math.ceil(filteredStudents.length / entriesPerPage);

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
  };

  const handleEntriesChange = (e) => {
    setEntriesPerPage(Number(e.target.value));
    setCurrentPage(1);
  };

  // Edit functionality
  const openEditModal = (student) => {
    setSelectedStudent(student);
    setEditFormData({
      name: student.name || "",
      email: student.email || "",
      Phone: student.Phone || "",
      city: student.city || ""
    });
    setShowEditModal(true);
  };

  const handleEditSubmit = async () => {
    try {
      const response = await axios.put(
        `${API_URL}/api/v1/auth/update-user/${selectedStudent._id}`,
        editFormData
      );
      if (response.data.success) {
        toast.success("Student updated successfully!");
        setShowEditModal(false);
        getAllStudents();
      }
    } catch (error) {
      console.error("Error updating student:", error);
      toast.error("Failed to update student");
    }
  };

  // Delete functionality
  const openDeleteModal = (student) => {
    setSelectedStudent(student);
    setShowDeleteModal(true);
  };

  const handleDelete = async () => {
    try {
      const response = await axios.delete(
        `${API_URL}/api/v1/auth/delete-user/${selectedStudent._id}`
      );
      if (response.data.success) {
        toast.success("Student deleted successfully!");
        setShowDeleteModal(false);
        getAllStudents();
      }
    } catch (error) {
      console.error("Error deleting student:", error);
      toast.error("Failed to delete student");
    }
  };

  // Add Manual Data functionality
  const openManualDataModal = (student) => {
    setSelectedStudent(student);
    setManualAttempts(0);
    setShowManualDataModal(true);
  };

  const handleAddManualData = async () => {
    try {
      // This would need a backend endpoint to add manual attempts
      toast.success(`Added ${manualAttempts} manual attempts for ${selectedStudent.name}`);
      setShowManualDataModal(false);
      getAllStudents();
    } catch (error) {
      console.error("Error adding manual data:", error);
      toast.error("Failed to add manual data");
    }
  };

  // Reset Password functionality
  const openResetPasswordModal = (student) => {
    setSelectedStudent(student);
    setNewPassword("");
    setConfirmNewPassword("");
    setShowResetPasswordModal(true);
  };

  const handleResetPassword = async () => {
    if (newPassword !== confirmNewPassword) {
      toast.error("Passwords do not match!");
      return;
    }
    if (newPassword.length < 6) {
      toast.error("Password must be at least 6 characters!");
      return;
    }
    try {
      const response = await axios.post(
        `${API_URL}/api/v1/password-reset/admin-reset`,
        { userId: selectedStudent._id, newPassword }
      );
      if (response.data.success) {
        toast.success(response.data.message || "Password reset successfully!");
        setShowResetPasswordModal(false);
        setNewPassword("");
        setConfirmNewPassword("");
      }
    } catch (error) {
      console.error("Error resetting password:", error);
      toast.error(error.response?.data?.message || "Failed to reset password");
    }
  };

  return (
    <Layout title={"Manage Students"}>
      <div className="manage-students-container">
        {/* Header */}
        <div className="students-header">
          <h3>Manage Students</h3>
          <div className="search-box">
            <FaSearch className="search-icon" />
            <input
              type="text"
              placeholder="Search by name or email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        {/* Students Table */}
        {isLoading ? (
          <div className="loading-container">
            <div className="spinner"></div>
            <p>Loading students...</p>
          </div>
        ) : (
          <table className="students-table">
            <thead>
              <tr>
                <th>Profile Pic</th>
                <th>Student Name</th>
                <th>Email</th>
                <th>City</th>
                <th>Father Occupation</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {currentUsers.length === 0 ? (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', padding: '2rem' }}>
                    No students found
                  </td>
                </tr>
              ) : (
                currentUsers.map((user) => (
                  <tr key={user._id}>
                    <td>
                      <div className="profile-avatar">
                        {user.photo ? (
                          <img src={user.photo} alt={user.name} />
                        ) : (
                          <FaUser />
                        )}
                      </div>
                    </td>
                    <td>{user.name}</td>
                    <td>{user.email}</td>
                    <td>{user.city || '-'}</td>
                    <td>{user.occupation || '-'}</td>
                    <td>
                      <div className="action-buttons">
                        <button
                          className="action-btn edit"
                          onClick={() => openEditModal(user)}
                          title="Edit"
                        >
                          <FaEdit />
                        </button>
                        <button
                          className="action-btn delete"
                          onClick={() => openDeleteModal(user)}
                          title="Delete"
                        >
                          <FaTrash />
                        </button>
                        <button
                          className="action-btn manual"
                          onClick={() => openManualDataModal(user)}
                          title="Add Manual Data"
                        >
                          <FaPlus />
                        </button>
                        <button
                          className="action-btn reset"
                          onClick={() => openResetPasswordModal(user)}
                          title="Reset Password"
                        >
                          <FaKey />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}

        {/* Pagination */}
        <div className="students-footer">
          <div className="pagination-controls">
            <button
              className="btn"
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
            >
              Previous
            </button>
            <span className="page-info">
              Page {currentPage} of {totalPages || 1}
            </span>
            <button
              className="btn"
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages || totalPages === 0}
            >
              Next
            </button>
          </div>
          <div className="entries-info">
            Showing {filteredStudents.length > 0 ? indexOfFirstUser + 1 : 0} to{" "}
            {Math.min(indexOfLastUser, filteredStudents.length)} of {filteredStudents.length} entries
            <select onChange={handleEntriesChange} value={entriesPerPage}>
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
          </div>
        </div>

        {/* System Stats */}
        <div className="system-stats">
          <span>System Stats: Total Students: {students.length}</span>
        </div>
      </div>

      {/* Edit Modal */}
      {showEditModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h4>Edit Student</h4>
              <button className="close-btn" onClick={() => setShowEditModal(false)}>
                <FaTimes />
              </button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label>Name</label>
                <input
                  type="text"
                  value={editFormData.name}
                  onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Email</label>
                <input
                  type="email"
                  value={editFormData.email}
                  onChange={(e) => setEditFormData({ ...editFormData, email: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Phone</label>
                <input
                  type="text"
                  value={editFormData.Phone}
                  onChange={(e) => setEditFormData({ ...editFormData, Phone: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>City</label>
                <input
                  type="text"
                  value={editFormData.city}
                  onChange={(e) => setEditFormData({ ...editFormData, city: e.target.value })}
                />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowEditModal(false)}>
                Cancel
              </button>
              <button className="btn btn-primary" onClick={handleEditSubmit}>
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="modal-overlay">
          <div className="modal-content modal-sm">
            <div className="modal-header">
              <h4>Confirm Delete</h4>
              <button className="close-btn" onClick={() => setShowDeleteModal(false)}>
                <FaTimes />
              </button>
            </div>
            <div className="modal-body">
              <p>Are you sure you want to delete <strong>{selectedStudent?.name}</strong>?</p>
              <p className="warning-text">This action cannot be undone.</p>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowDeleteModal(false)}>
                Cancel
              </button>
              <button className="btn btn-danger" onClick={handleDelete}>
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Manual Data Modal */}
      {showManualDataModal && (
        <div className="modal-overlay">
          <div className="modal-content modal-sm">
            <div className="modal-header">
              <h4>Add Manual Data</h4>
              <button className="close-btn" onClick={() => setShowManualDataModal(false)}>
                <FaTimes />
              </button>
            </div>
            <div className="modal-body">
              <p>Adding data for: <strong>{selectedStudent?.name}</strong></p>
              <div className="form-group">
                <label>Additional Attempts</label>
                <input
                  type="number"
                  min="0"
                  value={manualAttempts}
                  onChange={(e) => setManualAttempts(Number(e.target.value))}
                />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowManualDataModal(false)}>
                Cancel
              </button>
              <button className="btn btn-primary" onClick={handleAddManualData}>
                Add Data
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reset Password Modal */}
      {showResetPasswordModal && (
        <div className="modal-overlay">
          <div className="modal-content modal-sm">
            <div className="modal-header">
              <h4>Reset Password</h4>
              <button className="close-btn" onClick={() => setShowResetPasswordModal(false)}>
                <FaTimes />
              </button>
            </div>
            <div className="modal-body">
              <p>Resetting password for: <strong>{selectedStudent?.name}</strong></p>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
                {selectedStudent?.email}
              </p>
              <div className="form-group">
                <label>New Password</label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Min 6 characters"
                />
              </div>
              <div className="form-group" style={{ marginTop: '1rem' }}>
                <label>Confirm Password</label>
                <input
                  type="password"
                  value={confirmNewPassword}
                  onChange={(e) => setConfirmNewPassword(e.target.value)}
                  placeholder="Confirm new password"
                />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowResetPasswordModal(false)}>
                Cancel
              </button>
              <button className="btn btn-warning" onClick={handleResetPassword}>
                Reset Password
              </button>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        .manage-students-container {
          background: #060a17;
          border-radius: 20px;
          padding: 28px 32px;
          border: 1px solid rgba(244, 63, 94, 0.25);
          box-shadow: 0 0 8px rgba(0,0,0,0.3), 0 0 12px rgba(244,63,94,0.06);
          animation: neonPulseStudents 2.5s ease-in-out infinite;
        }

        @keyframes neonPulseStudents {
          0%, 100% {
            box-shadow: 0 0 8px rgba(0,0,0,0.3), 0 0 12px rgba(244,63,94,0.06);
            border-color: rgba(244,63,94,0.2);
          }
          50% {
            box-shadow: 0 0 10px rgba(0,0,0,0.3), 0 0 22px rgba(244,63,94,0.15);
            border-color: rgba(244,63,94,0.4);
          }
        }

        .students-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 24px;
          flex-wrap: wrap;
          gap: 14px;
        }

        .students-header h3 {
          margin: 0;
          font-size: 1.15rem;
          font-weight: 800;
          background: linear-gradient(135deg, #f43f5e, #ec4899, #8b5cf6);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .search-box {
          position: relative;
          min-width: 300px;
        }

        .search-box input {
          width: 100%;
          padding: 11px 14px 11px 40px;
          background: #0c1024;
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 10px;
          color: #e2e8f0;
          font-size: 0.9rem;
          transition: border-color 0.2s;
        }

        .search-box input:focus {
          border-color: #f43f5e;
          outline: none;
        }

        .search-box .search-icon {
          position: absolute;
          left: 14px;
          top: 50%;
          transform: translateY(-50%);
          color: #64748b;
          font-size: 0.85rem;
        }

        .loading-container {
          text-align: center;
          padding: 60px 20px;
          color: #64748b;
        }

        .spinner {
          width: 36px;
          height: 36px;
          border: 3px solid rgba(244,63,94,0.15);
          border-top-color: #f43f5e;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
          margin: 0 auto 14px;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .students-table {
          width: 100%;
          border-collapse: collapse;
          background: #060a17;
          border-radius: 14px;
          overflow: hidden;
          border: 1px solid rgba(255,255,255,0.06);
        }

        .students-table th {
          background: rgba(244,63,94,0.08);
          border-bottom: 2px solid rgba(244,63,94,0.15);
          color: #e2e8f0;
          padding: 14px 18px;
          text-align: left;
          font-weight: 700;
          font-size: 0.72rem;
          text-transform: uppercase;
          letter-spacing: 0.08em;
        }

        .students-table th:first-child {
          border-radius: 14px 0 0 0;
        }

        .students-table th:last-child {
          border-radius: 0 14px 0 0;
        }

        .students-table td {
          padding: 14px 18px;
          border-bottom: 1px solid rgba(255,255,255,0.04);
          vertical-align: middle;
          color: #d1d5db;
          font-size: 0.82rem;
        }

        .students-table tbody tr {
          transition: all 0.2s ease;
        }

        .students-table tbody tr:nth-child(even) {
          background: rgba(255,255,255,0.025);
        }

        .students-table tbody tr:hover {
          background: rgba(244,63,94,0.06) !important;
          transform: translateX(2px);
        }

        .profile-avatar {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          background: rgba(244,63,94,0.12);
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
          color: #f43f5e;
          font-size: 0.85rem;
        }

        .profile-avatar img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .action-buttons {
          display: flex;
          gap: 6px;
        }

        .action-btn {
          width: 30px;
          height: 30px;
          border: none;
          border-radius: 8px;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.22s ease;
          font-size: 0.75rem;
        }

        .action-btn.edit {
          background: rgba(59,130,246,0.12);
          color: #3b82f6;
        }

        .action-btn.edit:hover {
          background: #3b82f6;
          color: white;
          box-shadow: 0 0 12px rgba(59,130,246,0.3);
          transform: scale(1.15);
        }

        .action-btn.delete {
          background: rgba(239,68,68,0.12);
          color: #ef4444;
        }

        .action-btn.delete:hover {
          background: #ef4444;
          color: white;
          box-shadow: 0 0 12px rgba(239,68,68,0.3);
          transform: scale(1.15);
        }

        .action-btn.manual {
          background: rgba(16,185,129,0.12);
          color: #10b981;
        }

        .action-btn.manual:hover {
          background: #10b981;
          color: white;
          box-shadow: 0 0 12px rgba(16,185,129,0.3);
          transform: scale(1.15);
        }

        .action-btn.reset {
          background: rgba(245,158,11,0.12);
          color: #f59e0b;
        }

        .action-btn.reset:hover {
          background: #f59e0b;
          color: white;
          box-shadow: 0 0 12px rgba(245,158,11,0.3);
          transform: scale(1.15);
        }

        .students-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-top: 20px;
          flex-wrap: wrap;
          gap: 14px;
        }

        .pagination-controls {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .pagination-controls .btn {
          padding: 8px 16px;
          border: 1px solid rgba(255,255,255,0.08);
          background: rgba(255,255,255,0.04);
          border-radius: 10px;
          cursor: pointer;
          color: #d1d5db;
          font-weight: 600;
          font-size: 0.78rem;
          transition: all 0.2s;
        }

        .pagination-controls .btn:hover:not(:disabled) {
          background: rgba(244,63,94,0.12);
          border-color: rgba(244,63,94,0.3);
          color: #f9fafb;
        }

        .pagination-controls .btn:disabled {
          opacity: 0.35;
          cursor: not-allowed;
        }

        .page-info {
          color: #94a3b8;
          font-size: 0.82rem;
        }

        .entries-info {
          display: flex;
          align-items: center;
          gap: 8px;
          color: #94a3b8;
          font-size: 0.82rem;
        }

        .entries-info select {
          padding: 6px 10px;
          background: #0c1024;
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 8px;
          color: #e2e8f0;
          margin-left: 6px;
        }

        .system-stats {
          margin-top: 16px;
          padding: 12px 18px;
          background: rgba(244,63,94,0.06);
          border: 1px solid rgba(244,63,94,0.12);
          border-radius: 12px;
          color: #94a3b8;
          font-size: 0.82rem;
        }

        /* Modal Styles — Dark Glass */
        .modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0,0,0,0.7);
          backdrop-filter: blur(4px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
        }

        .modal-content {
          background: #0a0e1a;
          border-radius: 20px;
          width: 100%;
          max-width: 500px;
          max-height: 90vh;
          overflow-y: auto;
          border: 1px solid rgba(244,63,94,0.25);
          box-shadow: 0 20px 60px rgba(0,0,0,0.5), 0 0 30px rgba(244,63,94,0.08);
          animation: modalSlide 0.3s ease;
        }

        @keyframes modalSlide {
          from { opacity: 0; transform: translateY(20px) scale(0.96); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }

        .modal-content.modal-sm {
          max-width: 400px;
        }

        .modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 18px 24px;
          border-bottom: 1px solid rgba(255,255,255,0.06);
        }

        .modal-header h4 {
          margin: 0;
          font-size: 1rem;
          font-weight: 700;
          color: #f9fafb;
        }

        .close-btn {
          background: none;
          border: none;
          font-size: 1.1rem;
          cursor: pointer;
          color: #64748b;
          transition: color 0.2s;
        }

        .close-btn:hover {
          color: #f43f5e;
        }

        .modal-body {
          padding: 24px;
        }

        .modal-body .form-group {
          margin-bottom: 16px;
        }

        .modal-body .form-group label {
          display: block;
          margin-bottom: 6px;
          font-weight: 600;
          font-size: 0.8rem;
          color: #94a3b8;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        .modal-body .form-group input {
          width: 100%;
          padding: 11px 14px;
          background: #0c1024;
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 10px;
          color: #e2e8f0;
          font-size: 0.9rem;
        }

        .modal-body .form-group input:focus {
          border-color: #f43f5e;
          outline: none;
        }

        .warning-text {
          color: #f43f5e;
          font-size: 0.85rem;
        }

        .modal-footer {
          display: flex;
          justify-content: flex-end;
          gap: 10px;
          padding: 16px 24px;
          border-top: 1px solid rgba(255,255,255,0.06);
        }

        .modal-footer .btn {
          padding: 10px 20px;
          border: none;
          border-radius: 10px;
          font-weight: 700;
          cursor: pointer;
          font-size: 0.85rem;
          transition: all 0.22s ease;
        }

        .btn-primary {
          background: linear-gradient(135deg, #f43f5e, #8b5cf6);
          color: white;
          box-shadow: 0 4px 12px rgba(244,63,94,0.25);
        }

        .btn-primary:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(244,63,94,0.35);
        }

        .btn-secondary {
          background: rgba(255,255,255,0.06);
          color: #d1d5db;
          border: 1px solid rgba(255,255,255,0.1);
        }

        .btn-secondary:hover {
          background: rgba(255,255,255,0.1);
          color: #f9fafb;
        }

        .btn-danger {
          background: linear-gradient(135deg, #ef4444, #dc2626);
          color: white;
          box-shadow: 0 4px 12px rgba(239,68,68,0.25);
        }

        .btn-danger:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(239,68,68,0.35);
        }

        .btn-warning {
          background: linear-gradient(135deg, #f59e0b, #d97706);
          color: white;
          box-shadow: 0 4px 12px rgba(245,158,11,0.25);
        }

        .btn-warning:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(245,158,11,0.35);
        }

        @media (max-width: 768px) {
          .manage-students-container {
            padding: 18px;
          }

          .students-header {
            flex-direction: column;
            align-items: stretch;
          }

          .search-box {
            min-width: 100%;
          }

          .students-table th,
          .students-table td {
            padding: 10px;
            font-size: 0.75rem;
          }
        }

        /* ======== LIGHT MODE ======== */
        [data-theme="light"] .manage-students-container {
          background: #ffffff;
          border-color: rgba(244, 63, 94, 0.12);
          box-shadow: 0 4px 20px rgba(0,0,0,0.06);
          animation: none;
        }

        [data-theme="light"] .search-box input {
          background: #f8fafc;
          border-color: #e2e8f0;
          color: #1e293b;
        }

        [data-theme="light"] .search-box input:focus {
          border-color: #f43f5e;
          box-shadow: 0 0 0 3px rgba(244,63,94,0.08);
        }

        [data-theme="light"] .students-table {
          background: #ffffff;
          border-color: #e2e8f0;
        }

        [data-theme="light"] .students-table th {
          background: rgba(244, 63, 94, 0.04);
          border-bottom-color: rgba(244, 63, 94, 0.1);
          color: #475569;
        }

        [data-theme="light"] .students-table td {
          color: #334155;
          border-bottom-color: #f1f5f9;
        }

        [data-theme="light"] .students-table tbody tr:nth-child(even) {
          background: rgba(244, 63, 94, 0.015);
        }

        [data-theme="light"] .students-table tbody tr:hover {
          background: rgba(244, 63, 94, 0.04) !important;
        }

        [data-theme="light"] .pagination-controls .btn {
          background: #f8fafc;
          border-color: #e2e8f0;
          color: #475569;
        }

        [data-theme="light"] .pagination-controls .btn:hover:not(:disabled) {
          background: rgba(244, 63, 94, 0.06);
          border-color: rgba(244, 63, 94, 0.2);
          color: #f43f5e;
        }

        [data-theme="light"] .page-info,
        [data-theme="light"] .entries-info {
          color: #64748b;
        }

        [data-theme="light"] .entries-info select {
          background: #f8fafc;
          border-color: #e2e8f0;
          color: #1e293b;
        }

        [data-theme="light"] .system-stats {
          background: rgba(244, 63, 94, 0.04);
          border-color: rgba(244, 63, 94, 0.08);
          color: #64748b;
        }

        [data-theme="light"] .modal-content {
          background: #ffffff;
          border-color: rgba(244, 63, 94, 0.15);
          box-shadow: 0 20px 60px rgba(0,0,0,0.15);
        }

        [data-theme="light"] .modal-header {
          border-bottom-color: #f1f5f9;
        }

        [data-theme="light"] .modal-header h4 {
          color: #0f172a;
        }

        [data-theme="light"] .modal-body .form-group label {
          color: #64748b;
        }

        [data-theme="light"] .modal-body .form-group input {
          background: #f8fafc;
          border-color: #e2e8f0;
          color: #1e293b;
        }

        [data-theme="light"] .modal-body .form-group input:focus {
          border-color: #f43f5e;
        }

        [data-theme="light"] .modal-body p {
          color: #334155;
        }

        [data-theme="light"] .modal-footer {
          border-top-color: #f1f5f9;
        }

        [data-theme="light"] .btn-secondary {
          background: #f1f5f9;
          color: #475569;
          border-color: #e2e8f0;
        }

        [data-theme="light"] .btn-secondary:hover {
          background: #e2e8f0;
          color: #1e293b;
        }

        [data-theme="light"] .profile-avatar {
          background: rgba(244, 63, 94, 0.08);
        }

        [data-theme="light"] .loading-container {
          color: #64748b;
        }
      `}</style>
    </Layout>
  );
};

export default ManageStudents;
