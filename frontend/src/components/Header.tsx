import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Header: React.FC = () => {
  const { user, logout } = useAuth();

  if (!user) return null;

  return (
    <div className="header">
      <div className="header-content">
        <h1>Subscription Platform</h1>
        <div className="header-actions">
          <span className="user-info">
            {user.name} ({user.role})
          </span>
          <Link to="/dashboard" className="btn btn-primary">
            Dashboard
          </Link>
          {user.role === "creator" || user.role === "admin" ? (
            <Link to="/content/new" className="btn btn-primary">
              Create Content
            </Link>
          ) : null}
          {user.role === "subscriber" ? (
            <Link to="/subscriptions" className="btn btn-primary">
              My Subscriptions
            </Link>
          ) : null}
          {user.role === "admin" ? (
            <Link to="/admin" className="btn btn-primary">
              Admin Panel
            </Link>
          ) : null}
          <Link to="/content" className="btn btn-primary">
            Content
          </Link>
          <button onClick={logout} className="btn btn-danger">
            Logout
          </button>
        </div>
      </div>
    </div>
  );
};

export default Header;
