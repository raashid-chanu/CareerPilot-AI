import api, { extractApiError } from "./api";

export const uploadResume = async (
  file,
  { targetRole = "Software Engineer", jobDescription = "" } = {}
) => {
  try {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("target_role", targetRole.trim() || "Software Engineer");
    if (jobDescription.trim()) {
      formData.append("job_description", jobDescription.trim());
    }

    const response = await api.post("/resume/upload", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });

    return response.data;
  } catch (error) {
    throw new Error(extractApiError(error));
  }
};

export const getResumeHistory = async () => {
  try {
    const response = await api.get("/resume/history");
    return response.data;
  } catch (error) {
    throw new Error(extractApiError(error));
  }
};

export const getResumeAnalysisById = async (analysisId) => {
  try {
    const response = await api.get(`/resume/${analysisId}`);
    return response.data;
  } catch (error) {
    throw new Error(extractApiError(error));
  }
};

export const deleteResumeAnalysis = async (analysisId) => {
  try {
    const response = await api.delete(`/resume/${analysisId}`);
    return response.data;
  } catch (error) {
    throw new Error(extractApiError(error));
  }
};

export const healthCheck = async () => {
  try {
    const response = await api.get("/health");
    return response.data;
  } catch (error) {
    throw new Error(extractApiError(error));
  }
};

export default {
  uploadResume,
  getResumeHistory,
  getResumeAnalysisById,
  deleteResumeAnalysis,
  healthCheck,
};
