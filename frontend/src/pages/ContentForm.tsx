import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { AxiosError } from "axios";
import apiClient from "../utils/axios";
import { useAuth } from "../context/AuthContext";
import Header from "../components/Header";
import { ContentFormData, ContentResponse, ContentType } from "../types";

const ContentForm: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const isEdit = !!id;
  const navigate = useNavigate();
  const { user } = useAuth();
  const [formData, setFormData] = useState<ContentFormData>({
    title: "",
    description: "",
    type: "other",
    url: "",
    isActive: true,
  });
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");

  useEffect(() => {
    if (isEdit) {
      fetchContent();
    }
  }, [id]);

  const fetchContent = async (): Promise<void> => {
    try {
      const response = await apiClient.get<{
        data: ContentResponse;
        message?: string;
      }>(`/content/${id}`);
      const content = response.data.data.content;
      setFormData({
        title: content.title || "",
        description: content.description || "",
        type: content.type || "other",
        url: content.url || "",
        isActive: content.isActive !== undefined ? content.isActive : true,
      });
    } catch (err) {
      const axiosError = err as AxiosError<{ message: string }>;
      setError(axiosError.response?.data?.message || "Error fetching content");
    }
  };

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ): void => {
    const value =
      e.target.type === "checkbox"
        ? (e.target as HTMLInputElement).checked
        : e.target.value;
    setFormData({
      ...formData,
      [e.target.name]: value,
    });
  };

  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement>
  ): Promise<void> => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (isEdit) {
        await apiClient.put(`/content/${id}`, formData);
      } else {
        await apiClient.post("/content", formData);
      }
      navigate("/content");
    } catch (err) {
      const axiosError = err as AxiosError<{ message: string }>;
      setError(axiosError.response?.data?.message || "Error saving content");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Header />
      <div className="container">
        <div className="card">
          <h2>{isEdit ? "Edit Content" : "Create New Content"}</h2>
          {error && <div className="error">{error}</div>}
          <form onSubmit={handleSubmit}>
            <label>Title *</label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              required
            />
            <label>Description</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={4}
            />
            <label>Type</label>
            <select name="type" value={formData.type} onChange={handleChange}>
              <option value="video">Video</option>
              <option value="article">Article</option>
              <option value="course">Course</option>
              <option value="other">Other</option>
            </select>
            <label>URL</label>
            <input
              type="url"
              name="url"
              value={formData.url}
              onChange={handleChange}
              placeholder="https://..."
            />
            {isEdit && (
              <>
                <label>
                  <input
                    type="checkbox"
                    name="isActive"
                    checked={formData.isActive}
                    onChange={handleChange}
                  />
                  Active
                </label>
              </>
            )}
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
              style={{ width: "100%", marginTop: "20px" }}
            >
              {loading ? "Saving..." : isEdit ? "Update" : "Create"}
            </button>
            <button
              type="button"
              onClick={() => navigate("/content")}
              className="btn"
              style={{ width: "100%", marginTop: "10px" }}
            >
              Cancel
            </button>
          </form>
        </div>
      </div>
    </>
  );
};

export default ContentForm;
