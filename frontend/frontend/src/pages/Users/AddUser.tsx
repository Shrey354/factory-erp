
import { useState, type ChangeEvent, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Sidebar from "../../components/Sidebar/Sidebar";
import api from "../../api/axios";
import "./AddUser.css";

const roles = [
  { value: "ADMIN", label: "Administrator" },
  { value: "OWNER", label: "Owner" },
  { value: "MANAGER", label: "Manager" },
  { value: "SALES", label: "Sales" },
  { value: "PURCHASE", label: "Purchase" },
  { value: "WAREHOUSE", label: "Warehouse" },
  { value: "PRODUCTION", label: "Production" },
  { value: "QC", label: "Quality Control" },
  { value: "ACCOUNTANT", label: "Accountant" },
];

interface UserFormData {
  username: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  role: string;
  password: string;
  confirmPassword: string;
  is_active: boolean;
  is_active_employee: boolean;
}

function AddUser() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState<UserFormData>({
    username: "",
    first_name: "",
    last_name: "",
    email: "",
    phone: "",
    role: "MANAGER",
    password: "",
    confirmPassword: "",
    is_active: true,
    is_active_employee: true,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleCheckboxChange = (
    e: ChangeEvent<HTMLInputElement>
  ) => {
    const { name, checked } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: checked,
    }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (formData.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    try {
      setLoading(true);

      const {
        confirmPassword,
        ...userData
      } = formData;

      await api.post("/accounts/users/", userData);

      navigate("/users");
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        const responseData = err.response?.data;

        if (responseData && typeof responseData === "object") {
          const messages = Object.entries(
            responseData as Record<string, unknown>
          )
            .map(([field, value]) => {
              const message = Array.isArray(value)
                ? value.join(", ")
                : String(value);

              return `${field}: ${message}`;
            })
            .join(" | ");

          setError(messages || "Unable to create user.");
        } else {
          setError("Unable to create user. Please try again.");
        }
      } else {
        setError("Something went wrong. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="add-user-layout">
      <Sidebar />

      <main className="add-user-main">
        <div className="add-user-header">
          <div>
            <h1>Add User</h1>
            <p>Create a new user account for your factory.</p>
          </div>

          <button
            type="button"
            className="back-users-btn"
            onClick={() => navigate("/users")}
          >
            Back to Users
          </button>
        </div>

        <form className="add-user-form" onSubmit={handleSubmit}>
          <div className="form-section">
            <h2>Personal Information</h2>
            <p>Enter the user's basic details.</p>

            <div className="add-user-grid">
              <div className="form-group">
                <label htmlFor="first_name">First Name</label>
                <input
                  id="first_name"
                  name="first_name"
                  type="text"
                  value={formData.first_name}
                  onChange={handleChange}
                  placeholder="Enter first name"
                />
              </div>

              <div className="form-group">
                <label htmlFor="last_name">Last Name</label>
                <input
                  id="last_name"
                  name="last_name"
                  type="text"
                  value={formData.last_name}
                  onChange={handleChange}
                  placeholder="Enter last name"
                />
              </div>

              <div className="form-group">
                <label htmlFor="email">Email</label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Enter email address"
                />
              </div>

              <div className="form-group">
                <label htmlFor="phone">Phone Number</label>
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="Enter phone number"
                />
              </div>
            </div>
          </div>

          <div className="form-section">
            <h2>Account Information</h2>
            <p>Set login credentials and access permissions.</p>

            <div className="add-user-grid">
              <div className="form-group">
                <label htmlFor="username">Username *</label>
                <input
                  id="username"
                  name="username"
                  type="text"
                  value={formData.username}
                  onChange={handleChange}
                  placeholder="Enter username"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="role">User Role *</label>
                <select
                  id="role"
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                  required
                >
                  {roles.map((role) => (
                    <option key={role.value} value={role.value}>
                      {role.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="password">Password *</label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Minimum 8 characters"
                  minLength={8}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="confirmPassword">
                  Confirm Password *
                </label>
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type="password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="Re-enter password"
                  required
                />
              </div>
            </div>
          </div>

          <div className="form-section">
            <h2>Account Status</h2>
            <p>Control account access and employee status.</p>

            <div className="user-status-options">
              <label className="user-checkbox">
                <input
                  type="checkbox"
                  name="is_active"
                  checked={formData.is_active}
                  onChange={handleCheckboxChange}
                />
                <span>
                  <strong>Active Account</strong>
                  <small>Allow this user to log in.</small>
                </span>
              </label>

              <label className="user-checkbox">
                <input
                  type="checkbox"
                  name="is_active_employee"
                  checked={formData.is_active_employee}
                  onChange={handleCheckboxChange}
                />
                <span>
                  <strong>Active Employee</strong>
                  <small>Mark this person as an active employee.</small>
                </span>
              </label>
            </div>
          </div>

          {error && (
            <div className="add-user-error">
              {error}
            </div>
          )}

          <div className="add-user-actions">
            <button
              type="button"
              className="cancel-user-btn"
              onClick={() => navigate("/users")}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="save-user-btn"
              disabled={loading}
            >
              {loading ? "Creating..." : "Create User"}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}

export default AddUser;
