import api, { extractApiError } from "./api";

export const generateRoadmap = async ({
  targetCareer,
  experienceLevel,
  timeframeWeeks,
}) => {
  try {
    const response = await api.post("/roadmaps/generate", {
      target_career: targetCareer,
      experience_level: experienceLevel,
      timeframe_weeks: Number(timeframeWeeks),
    });
    return response.data;
  } catch (error) {
    throw new Error(extractApiError(error));
  }
};

export const getRoadmaps = async () => {
  try {
    const response = await api.get("/roadmaps");
    return response.data;
  } catch (error) {
    throw new Error(extractApiError(error));
  }
};

export const toggleRoadmapMilestone = async (roadmapId, milestoneId) => {
  try {
    const response = await api.patch(
      `/roadmaps/${roadmapId}/milestones/${milestoneId}`
    );
    return response.data;
  } catch (error) {
    throw new Error(extractApiError(error));
  }
};

export const deleteRoadmap = async (roadmapId) => {
  try {
    const response = await api.delete(`/roadmaps/${roadmapId}`);
    return response.data;
  } catch (error) {
    throw new Error(extractApiError(error));
  }
};
