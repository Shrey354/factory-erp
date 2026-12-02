
import { useEffect, useState } from "react";
import Sidebar from "../../components/Sidebar/Sidebar";
import api from "../../api/axios";
import "./Users.css";
import { useNavigate } from "react-router-dom";

interface User {
  id: number;
  username: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  role: string;
  is_active: boolean;
  is_active_employee: boolean;
}

function Users() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await api.get("/accounts/users/");
      setUsers(response.data);
      setError("");
    } catch (err) {
      console.error("Failed to fetch users:", err);
      setError("Unable to load users. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="users-layout">
      <Sidebar />

      <main className="users-main">
        <div className="users-header">
          <div>
            <h1>Users</h1>
            <p>Manage system users and employee access.</p>
          </div>

         <button
            className="add-user-btn"
            onClick={() => navigate("/users/add")}
        >
            + Add User
        </button>
        </div>

        <div className="users-summary">
          <div className="users-summary-card">
            <span>Total Users</span>
            <h2>{users.length}</h2>
          </div>

          <div className="users-summary-card">
            <span>Active Users</span>
            <h2>{users.filter(user => user.is_active).length}</h2>
          </div>

          <div className="users-summary-card">
            <span>Employees</span>
            <h2>{users.filter(user => user.is_active_employee).length}</h2>
          </div>
        </div>

        <div className="users-table-container">
          <div className="users-table-header">
            <h2>User List</h2>
            <button onClick={fetchUsers}>Refresh</button>
          </div>

          {loading ? (
            <p>Loading users...</p>
          ) : error ? (
            <p className="users-error">{error}</p>
          ) : users.length === 0 ? (
            <p>No users found.</p>
          ) : (
            <table className="users-table">
              <thead>
                <tr>
                  <th>Username</th>
                  <th>Full Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Role</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {users.map(user => (
                  <tr key={user.id}>
                    <td>{user.username}</td>
                    <td>
                      {user.first_name} {user.last_name}
                    </td>
                    <td>{user.email || "-"}</td>
                    <td>{user.phone || "-"}</td>
                    <td>{user.role}</td>
                    <td>
                      <span
                        className={
                          user.is_active
                            ? "user-status active"
                            : "user-status inactive"
                        }
                      >
                        {user.is_active ? "Active" : "Inactive"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </main>
    </div>
  );
}

export default Users;
