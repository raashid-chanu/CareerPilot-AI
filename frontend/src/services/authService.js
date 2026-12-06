import api, { extractApiError } from "./api";

export const registerUser = async (payload) => {
  try {
    const response = await api.post("/auth/register", {
      full_name: payload.full_name.trim(),
      email: payload.email.trim(),
      college: payload.college.trim(),
      branch: payload.branch,
      semester: Number(payload.semester),
      password: payload.password,
    });
    return response.data;
  } catch (error) {
    throw new Error(extractApiError(error));
  }
};

export const loginUser = async ({ email, password }) => {
  try {
    const response = await api.post("/auth/login", {
      email: email.trim(),
      password,
    });
    return response.data;
  } catch (error) {
    throw new Error(extractApiError(error));
  }
};

export const getCurrentUser = async () => {
  try {
    const response = await api.get("/auth/me");
    return response.data;
  } catch (error) {
    throw new Error(extractApiError(error));
  }
};
