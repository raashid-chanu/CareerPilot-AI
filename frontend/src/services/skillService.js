import api, { extractApiError } from "./api";

export const analyzeSkillGap = async ({ targetRole, currentSkills }) => {
  try {
    const response = await api.post("/skills/analyze", {
      target_role: targetRole,
      current_skills: currentSkills,
    });
    return response.data;
  } catch (error) {
    throw new Error(extractApiError(error));
  }
};

export const getSkillAssessments = async () => {
  try {
    const response = await api.get("/skills/assessments");
    return response.data;
  } catch (error) {
    throw new Error(extractApiError(error));
  }
};

export const toggleSkillCompletion = async (assessmentId, skill) => {
  try {
    const response = await api.patch(`/skills/assessments/${assessmentId}/toggle`, {
      skill,
    });
    return response.data;
  } catch (error) {
    throw new Error(extractApiError(error));
  }
};

export const deleteSkillAssessment = async (assessmentId) => {
  try {
    const response = await api.delete(`/skills/assessments/${assessmentId}`);
    return response.data;
  } catch (error) {
    throw new Error(extractApiError(error));
  }
};
