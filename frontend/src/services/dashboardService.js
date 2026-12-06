import api, { extractApiError } from "./api";

export const getDashboardSummary = async () => {
  try {
    const response = await api.get("/dashboard/summary");
    return response.data;
  } catch (error) {
    throw new Error(extractApiError(error));
  }
};

export const updateStudentProfile = async (payload) => {
  try {
    const response = await api.put("/dashboard/profile", payload);
    return response.data;
  } catch (error) {
    throw new Error(extractApiError(error));
  }
};
