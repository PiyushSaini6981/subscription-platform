import React, { useState, useEffect } from "react";
import { AxiosError } from "axios";
import apiClient from "../utils/axios";
import { useAuth } from "../context/AuthContext";
import Header from "../components/Header";
import {
  Subscription,
  SubscriptionListResponse,
  UserListResponse,
  SubscribeFormData,
  PlanType,
} from "../types";

const Subscriptions: React.FC = () => {
  const { user } = useAuth();
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [creators, setCreators] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>("");
  const [showSubscribeForm, setShowSubscribeForm] = useState<boolean>(false);
  const [subscribeData, setSubscribeData] = useState<SubscribeFormData>({
    creatorId: "",
    planType: "monthly",
  });

  useEffect(() => {
    fetchSubscriptions();
    fetchCreators();
  }, []);

  const fetchSubscriptions = async (): Promise<void> => {
    try {
      const response = await apiClient.get<{
        data: SubscriptionListResponse;
        message?: string;
      }>("/subscriptions/my-subscriptions");
      setSubscriptions(response.data.data.subscriptions);
    } catch (err) {
      const axiosError = err as AxiosError<{ message: string }>;
      setError(
        axiosError.response?.data?.message || "Error fetching subscriptions"
      );
    } finally {
      setLoading(false);
    }
  };

  const fetchCreators = async (): Promise<void> => {
    try {
      const response = await apiClient.get<{
        data: UserListResponse;
        message?: string;
      }>("/users/creators/list");
      setCreators(response.data.data.creators || []);
    } catch (err) {
      console.error("Error fetching creators:", err);
    }
  };

  const handleSubscribe = async (
    e: React.FormEvent<HTMLFormElement>
  ): Promise<void> => {
    e.preventDefault();
    setError("");

    try {
      await apiClient.post("/subscriptions", subscribeData);
      setShowSubscribeForm(false);
      setSubscribeData({ creatorId: "", planType: "monthly" });
      fetchSubscriptions();
    } catch (err) {
      const axiosError = err as AxiosError<{ message: string }>;
      setError(
        axiosError.response?.data?.message || "Error creating subscription"
      );
    }
  };

  const handleRenew = async (
    subscriptionId: string,
    planType: PlanType
  ): Promise<void> => {
    if (!window.confirm(`Renew subscription with ${planType} plan?`)) {
      return;
    }

    try {
      await apiClient.post(`/subscriptions/${subscriptionId}/renew`, {
        planType,
      });
      fetchSubscriptions();
    } catch (err) {
      const axiosError = err as AxiosError<{ message: string }>;
      alert(
        axiosError.response?.data?.message || "Error renewing subscription"
      );
    }
  };

  const getStatusBadge = (subscription: Subscription): JSX.Element => {
    if (!subscription.isActive) {
      return <span style={{ color: "#dc3545" }}>Inactive</span>;
    }
    if (subscription.isValid) {
      return <span style={{ color: "#28a745" }}>Active</span>;
    }
    return <span style={{ color: "#ffc107" }}>Expired (Grace Period)</span>;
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
          <h2>My Subscriptions</h2>
          {error && <div className="error">{error}</div>}
          <button
            onClick={() => setShowSubscribeForm(!showSubscribeForm)}
            className="btn btn-success"
            style={{ marginBottom: "20px" }}
          >
            {showSubscribeForm ? "Cancel" : "Subscribe to Creator"}
          </button>

          {showSubscribeForm && (
            <div
              className="card"
              style={{ marginBottom: "20px", backgroundColor: "#f8f9fa" }}
            >
              <h3>Subscribe to a Creator</h3>
              <form onSubmit={handleSubscribe}>
                <label>Creator</label>
                <select
                  name="creatorId"
                  value={subscribeData.creatorId}
                  onChange={(e) =>
                    setSubscribeData({
                      ...subscribeData,
                      creatorId: e.target.value,
                    })
                  }
                  required
                >
                  <option value="">Select a creator</option>
                  {creators.map((creator) => (
                    <option
                      key={creator._id || creator.id}
                      value={creator._id || creator.id}
                    >
                      {creator.name} ({creator.email})
                    </option>
                  ))}
                </select>
                <label>Plan Type</label>
                <select
                  name="planType"
                  value={subscribeData.planType}
                  onChange={(e) =>
                    setSubscribeData({
                      ...subscribeData,
                      planType: e.target.value as PlanType,
                    })
                  }
                  required
                >
                  <option value="monthly">Monthly</option>
                  <option value="yearly">Yearly</option>
                </select>
                <button
                  type="submit"
                  className="btn btn-primary"
                  style={{ marginTop: "10px" }}
                >
                  Subscribe
                </button>
              </form>
            </div>
          )}

          {subscriptions.length === 0 ? (
            <p>You don't have any subscriptions yet.</p>
          ) : (
            <div>
              {subscriptions.map((subscription) => (
                <div
                  key={subscription._id}
                  className="card"
                  style={{ marginBottom: "15px" }}
                >
                  <h3>
                    Subscription to{" "}
                    {typeof subscription.creator === "object" &&
                    "name" in subscription.creator
                      ? subscription.creator.name
                      : "Unknown"}
                  </h3>
                  <p>
                    <strong>Status:</strong> {getStatusBadge(subscription)}
                  </p>
                  <p>
                    <strong>Plan:</strong> {subscription.planType}
                  </p>
                  <p>
                    <strong>Start Date:</strong>{" "}
                    {new Date(subscription.startDate).toLocaleDateString()}
                  </p>
                  <p>
                    <strong>Expiry Date:</strong>{" "}
                    {new Date(subscription.expiryDate).toLocaleDateString()}
                  </p>
                  {subscription.daysRemaining !== undefined &&
                    subscription.daysRemaining > 0 && (
                      <p>
                        <strong>Days Remaining:</strong>{" "}
                        {subscription.daysRemaining}
                      </p>
                    )}
                  {subscription.isActive && (
                    <div style={{ marginTop: "10px" }}>
                      <button
                        onClick={() => handleRenew(subscription._id, "monthly")}
                        className="btn btn-success"
                      >
                        Renew (Monthly)
                      </button>
                      <button
                        onClick={() => handleRenew(subscription._id, "yearly")}
                        className="btn btn-success"
                      >
                        Renew (Yearly)
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default Subscriptions;
