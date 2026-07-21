import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:8001/api",
  timeout: 30000,
});

const handleError = (error) => {
  if (error.response?.data?.detail) {
    throw new Error(error.response.data.detail);
  }

  if (error.message) {
    throw new Error(error.message);
  }

  throw new Error("Unexpected error occurred.");
};

export const uploadResume = async (file) => {
  try {
    const formData = new FormData();
    formData.append("file", file);

    const response = await api.post("/resume/upload", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });

    return response.data;
  } catch (error) {
    handleError(error);
  }
};

export const analyzeResume = async (filename) => {
  try {
    const response = await api.post("/resume/analyze", { filename });
    return response.data;
  } catch (error) {
    handleError(error);
  }
};

export const healthCheck = async () => {
  try {
    const response = await api.get("/health");
    return response.data;
  } catch (error) {
    handleError(error);
  }
};

export default {
  uploadResume,
  analyzeResume,
  healthCheck,
};
