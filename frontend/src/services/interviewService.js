import api, { extractApiError } from "./api";

export const startInterviewSession = async ({
  mode,
  domain,
  difficulty,
  questionCount = 5,
}) => {
  try {
    const response = await api.post("/interviews/start", {
      mode,
      domain,
      difficulty,
      question_count: questionCount,
    });
    return response.data;
  } catch (error) {
    throw new Error(extractApiError(error));
  }
};

export const submitInterviewAnswer = async (
  sessionId,
  { questionIndex, answerText, deliveryMetrics = {} }
) => {
  try {
    const response = await api.post(`/interviews/${sessionId}/answer`, {
      question_index: questionIndex,
      answer_text: answerText,
      delivery_metrics: deliveryMetrics,
    });
    return response.data;
  } catch (error) {
    throw new Error(extractApiError(error));
  }
};

export const completeInterviewSession = async (sessionId) => {
  try {
    const response = await api.post(`/interviews/${sessionId}/complete`);
    return response.data;
  } catch (error) {
    throw new Error(extractApiError(error));
  }
};

export const getInterviewHistory = async () => {
  try {
    const response = await api.get("/interviews/history");
    return response.data;
  } catch (error) {
    throw new Error(extractApiError(error));
  }
};

export const getInterviewSession = async (sessionId) => {
  try {
    const response = await api.get(`/interviews/${sessionId}`);
    return response.data;
  } catch (error) {
    throw new Error(extractApiError(error));
  }
};
