import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Header from "../components/Header";

const Dashboard: React.FC = () => {
  const { user } = useAuth();

  return (
    <>
      <Header />
      <div className="container">
        <div className="card">
          <h2>Dashboard</h2>
          <div style={{ marginTop: "20px" }}>
            <p>
              <strong>Name:</strong> {user?.name}
            </p>
            <p>
              <strong>Email:</strong> {user?.email}
            </p>
            <p>
              <strong>Age:</strong> {user?.age}
            </p>
            <p>
              <strong>Role:</strong> {user?.role}
            </p>
          </div>
        </div>

        <div className="card">
          <h3>Quick Actions</h3>
          <div style={{ marginTop: "20px" }}>
            <Link to="/content" className="btn btn-primary">
              View Content
            </Link>
            {user?.role === "creator" || user?.role === "admin" ? (
              <>
                <Link to="/content/new" className="btn btn-success">
                  Create New Content
                </Link>
              </>
            ) : null}
            {user?.role === "subscriber" ? (
              <Link to="/subscriptions" className="btn btn-primary">
                Manage Subscriptions
              </Link>
            ) : null}
            {user?.role === "admin" ? (
              <Link to="/admin" className="btn btn-primary">
                Admin Panel
              </Link>
            ) : null}
          </div>
        </div>
      </div>
    </>
  );
};

export default Dashboard;
