import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { SignupFormData, UserRole } from "../types";

const Login: React.FC = () => {
  const [isSignup, setIsSignup] = useState<boolean>(false);
  const [formData, setFormData] = useState<SignupFormData>({
    name: "",
    age: "",
    email: "",
    password: "",
    role: "subscriber",
  });
  const [error, setError] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const { login, signup } = useAuth();
  const navigate = useNavigate();

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ): void => {
    // Clear error when user starts typing
    if (error) {
      setError("");
    }
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement>
  ): Promise<void> => {
    e.preventDefault();
    e.stopPropagation();

    // Don't proceed if already loading
    if (loading) {
      return;
    }

    setError("");
    setLoading(true);

    try {
      let result;
      if (isSignup) {
        result = await signup(
          formData.name,
          parseInt(formData.age),
          formData.email,
          formData.password,
          formData.role
        );
      } else {
        result = await login(formData.email, formData.password);
      }

      if (result.success) {
        // Only navigate on success
        navigate("/dashboard");
      } else {
        // Show error without navigation
        const errorMessage =
          result.message || "Invalid credentials. Please try again.";
        setError(errorMessage);
        setLoading(false);
      }
    } catch (err: any) {
      console.error("Unexpected error:", err);
      const errorMessage =
        err?.response?.data?.message ||
        err?.message ||
        "An unexpected error occurred. Please try again.";
      setError(errorMessage);
      setLoading(false);
    }
  };

  return (
    <div
      className="container"
      style={{ maxWidth: "500px", marginTop: "100px" }}
    >
      <div className="card">
        <h2>{isSignup ? "Sign Up" : "Login"}</h2>
        {error && (
          <div
            className="error"
            style={{
              backgroundColor: "#f8d7da",
              color: "#721c24",
              padding: "12px",
              borderRadius: "4px",
              marginBottom: "20px",
              border: "1px solid #f5c6cb",
              fontSize: "14px",
            }}
          >
            {error}
          </div>
        )}
        <form onSubmit={handleSubmit} noValidate>
          {isSignup && (
            <>
              <label>Name</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
              />
              <label>Age</label>
              <input
                type="number"
                name="age"
                value={formData.age}
                onChange={handleChange}
                required
                min="1"
              />
              <label>Role</label>
              <select
                name="role"
                value={formData.role}
                onChange={handleChange}
                required
              >
                <option value="subscriber">Subscriber</option>
                <option value="creator">Creator</option>
                <option value="admin">Admin</option>
              </select>
            </>
          )}
          <label>Email</label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            required
          />
          <label>Password</label>
          <input
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            required
            minLength={6}
          />
          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
            style={{ width: "100%", marginTop: "20px" }}
          >
            {loading ? "Processing..." : isSignup ? "Sign Up" : "Login"}
          </button>
        </form>
        <p style={{ marginTop: "20px", textAlign: "center" }}>
          {isSignup ? (
            <>
              Already have an account?{" "}
              <button
                onClick={() => {
                  setIsSignup(false);
                  setError(""); // Clear error when switching modes
                }}
                style={{
                  background: "none",
                  border: "none",
                  color: "#007bff",
                  cursor: "pointer",
                }}
              >
                Login
              </button>
            </>
          ) : (
            <>
              Don't have an account?{" "}
              <button
                onClick={() => {
                  setIsSignup(true);
                  setError(""); // Clear error when switching modes
                }}
                style={{
                  background: "none",
                  border: "none",
                  color: "#007bff",
                  cursor: "pointer",
                }}
              >
                Sign Up
              </button>
            </>
          )}
        </p>
      </div>
    </div>
  );
};

export default Login;
