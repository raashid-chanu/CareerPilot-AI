import api, { extractApiError } from "./api";

export const getCodingProblems = async (difficulty = "") => {
  try {
    const params = difficulty ? { difficulty } : {};
    const response = await api.get("/coding/problems", { params });
    return response.data;
  } catch (error) {
    throw new Error(extractApiError(error));
  }
};

export const generateCodingProblem = async ({ difficulty, topic }) => {
  try {
    const response = await api.post("/coding/generate", { difficulty, topic });
    return response.data;
  } catch (error) {
    throw new Error(extractApiError(error));
  }
};

export const submitCodingSolution = async (payload) => {
  try {
    const response = await api.post("/coding/submit", payload);
    return response.data;
  } catch (error) {
    throw new Error(extractApiError(error));
  }
};

export const getCodingSubmissions = async () => {
  try {
    const response = await api.get("/coding/submissions");
    return response.data;
  } catch (error) {
    throw new Error(extractApiError(error));
  }
};
