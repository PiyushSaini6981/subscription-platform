import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { AxiosError } from "axios";
import apiClient from "../utils/axios";
import { useAuth } from "../context/AuthContext";
import Header from "../components/Header";
import { Content, ContentListResponse } from "../types";

const ContentList: React.FC = () => {
  const { user } = useAuth();
  const [contents, setContents] = useState<Content[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>("");

  useEffect(() => {
    fetchContents();
  }, []);

  const fetchContents = async (): Promise<void> => {
    try {
      setLoading(true);
      const response = await apiClient.get<{
        data: ContentListResponse;
        message?: string;
      }>("/content");
      setContents(response.data.data.contents);
    } catch (err) {
      const axiosError = err as AxiosError<{ message: string }>;
      setError(axiosError.response?.data?.message || "Error fetching content");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string): Promise<void> => {
    if (!window.confirm("Are you sure you want to delete this content?")) {
      return;
    }

    try {
      await apiClient.delete(`/content/${id}`);
      fetchContents();
    } catch (err) {
      const axiosError = err as AxiosError<{ message: string }>;
      alert(axiosError.response?.data?.message || "Error deleting content");
    }
  };

  const isCreator = (content: Content): boolean => {
    if (typeof content.creator === "object" && "_id" in content.creator) {
      return content.creator._id === user?.id;
    }
    return false;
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
          <h2>Content</h2>
          {error && <div className="error">{error}</div>}
          {contents.length === 0 ? (
            <p>No content available.</p>
          ) : (
            <div>
              {contents.map((content) => (
                <div
                  key={content._id}
                  className="card"
                  style={{ marginBottom: "15px" }}
                >
                  <h3>{content.title}</h3>
                  <p>{content.description}</p>
                  <p>
                    <strong>Type:</strong> {content.type}
                  </p>
                  <p>
                    <strong>Creator:</strong>{" "}
                    {typeof content.creator === "object" &&
                    "name" in content.creator
                      ? content.creator.name
                      : "Unknown"}
                  </p>
                  {content.url && (
                    <p>
                      <strong>URL:</strong>{" "}
                      <a
                        href={content.url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {content.url}
                      </a>
                    </p>
                  )}
                  <div style={{ marginTop: "10px" }}>
                    {(user?.role === "admin" ||
                      (user?.role === "creator" && isCreator(content))) && (
                      <>
                        <Link
                          to={`/content/edit/${content._id}`}
                          className="btn btn-primary"
                        >
                          Edit
                        </Link>
                        <button
                          onClick={() => handleDelete(content._id)}
                          className="btn btn-danger"
                        >
                          Delete
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default ContentList;
