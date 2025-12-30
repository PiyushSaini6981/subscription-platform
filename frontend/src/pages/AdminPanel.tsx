import React, { useState, useEffect } from "react";
import { AxiosError } from "axios";
import apiClient from "../utils/axios";
import { useAuth } from "../context/AuthContext";
import Header from "../components/Header";
import {
  User,
  Subscription,
  UserListResponse,
  SubscriptionListResponse,
} from "../types";

const AdminPanel: React.FC = () => {
  const { user } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<"users" | "subscriptions">(
    "users"
  );
  const fetchUsers = async (): Promise<void> => {
    try {
      const response = await apiClient.get<{
        data: UserListResponse;
        message?: string;
      }>("/users");
      setUsers(response.data.data.users || []);
    } catch (err) {
      console.error("Error fetching users:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchSubscriptions = async (): Promise<void> => {
    try {
      const response = await apiClient.get<{
        data: SubscriptionListResponse;
        message?: string;
      }>("/subscriptions/admin/all");
      setSubscriptions(response.data.data.subscriptions);
    } catch (err) {
      console.error("Error fetching subscriptions:", err);
    }
  };
  useEffect(() => {
    if (user?.role === "admin") {
      fetchUsers();
      fetchSubscriptions();
    }
  }, [user]);

  const isSubscriptionValid = (subscription: Subscription): boolean => {
    if (!subscription.isActive) return false;

    const now = new Date();
    const expiryDate = new Date(subscription.expiryDate);
    const gracePeriodEnd = new Date(expiryDate);
    gracePeriodEnd.setDate(gracePeriodEnd.getDate() + 3); // 3 days grace period

    return now <= gracePeriodEnd;
  };

  if (loading) {
    return (
      <>
        <Header />
        <div className="container">Loading...</div>
      </>
    );
  }

  return (
    <>
      <Header />
      <div className="container">
        <div className="card">
          <h2>Admin Panel</h2>
          <div style={{ marginBottom: "20px" }}>
            <button
              onClick={() => setActiveTab("users")}
              className={`btn ${activeTab === "users" ? "btn-primary" : ""}`}
            >
              Users
            </button>
            <button
              onClick={() => setActiveTab("subscriptions")}
              className={`btn ${
                activeTab === "subscriptions" ? "btn-primary" : ""
              }`}
            >
              Subscriptions
            </button>
          </div>

          {activeTab === "users" && (
            <div>
              <h3>All Users ({users.length})</h3>
              {users.map((u) => (
                <div
                  key={u.id}
                  className="card"
                  style={{ marginBottom: "15px" }}
                >
                  <p>
                    <strong>Name:</strong> {u.name}
                  </p>
                  <p>
                    <strong>Email:</strong> {u.email}
                  </p>
                  <p>
                    <strong>Age:</strong> {u.age}
                  </p>
                  <p>
                    <strong>Role:</strong> {u.role}
                  </p>
                </div>
              ))}
            </div>
          )}

          {activeTab === "subscriptions" && (
            <div>
              <h3>All Subscriptions ({subscriptions.length})</h3>
              {subscriptions.map((sub) => (
                <div
                  key={sub._id}
                  className="card"
                  style={{ marginBottom: "15px" }}
                >
                  <p>
                    <strong>Subscriber:</strong>{" "}
                    {typeof sub.subscriber === "object" &&
                    "name" in sub.subscriber
                      ? `${sub.subscriber.name} (${sub.subscriber.email})`
                      : "Unknown"}
                  </p>
                  <p>
                    <strong>Creator:</strong>{" "}
                    {typeof sub.creator === "object" && "name" in sub.creator
                      ? `${sub.creator.name} (${sub.creator.email})`
                      : "Unknown"}
                  </p>
                  <p>
                    <strong>Plan:</strong> {sub.planType}
                  </p>
                  <p>
                    <strong>Status:</strong>{" "}
                    {sub.isActive ? "Active" : "Inactive"}
                  </p>
                  <p>
                    <strong>Valid:</strong>{" "}
                    {isSubscriptionValid(sub) ? "Yes" : "No"}
                  </p>
                  <p>
                    <strong>Start:</strong>{" "}
                    {new Date(sub.startDate).toLocaleDateString()}
                  </p>
                  <p>
                    <strong>Expiry:</strong>{" "}
                    {new Date(sub.expiryDate).toLocaleDateString()}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default AdminPanel;
