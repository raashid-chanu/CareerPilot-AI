import api, { extractApiError } from "./api";

export const getInternships = async ({ status = "", q = "" } = {}) => {
  try {
    const params = {};
    if (status) params.status = status;
    if (q.trim()) params.q = q.trim();
    const response = await api.get("/internships", { params });
    return response.data;
  } catch (error) {
    throw new Error(extractApiError(error));
  }
};

export const createInternship = async (payload) => {
  try {
    const response = await api.post("/internships", payload);
    return response.data;
  } catch (error) {
    throw new Error(extractApiError(error));
  }
};

export const updateInternship = async (id, payload) => {
  try {
    const response = await api.put(`/internships/${id}`, payload);
    return response.data;
  } catch (error) {
    throw new Error(extractApiError(error));
  }
};

export const deleteInternship = async (id) => {
  try {
    const response = await api.delete(`/internships/${id}`);
    return response.data;
  } catch (error) {
    throw new Error(extractApiError(error));
  }
};
