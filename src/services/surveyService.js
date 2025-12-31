import axiosInstance from '../utils/axiosInstance';

const surveyService = {
  // Lấy danh sách tất cả surveys
  getAllSurveys: async () => {
    try {
      const response = await axiosInstance.get('/surveys');
      return {
        success: true,
        data: response.data.data,
        message: response.data.message,
      };
    } catch (error) {
      return {
        success: false,
        message:
          error.response?.data?.message || 'Lỗi khi lấy danh sách khảo sát',
        error: error.response?.data || error.message,
      };
    }
  },

  // Lấy danh sách survey theo type
  getSurveysByType: async (type) => {
    try {
      const response = await axiosInstance.get(`/surveys/type/${type}`);
      return {
        success: true,
        data: response.data.data,
        message: response.data.message,
      };
    } catch (error) {
      return {
        success: false,
        message:
          error.response?.data?.message || 'Lỗi khi lấy danh sách khảo sát',
        error: error.response?.data || error.message,
      };
    }
  },

  // Lấy danh sách tất cả surveys cho assessment
  getAllSurveysForAssessment: async () => {
    try {
      const response = await axiosInstance.get('/surveys/assessment');
      return {
        success: true,
        data: response.data.data,
        message: response.data.message,
      };
    } catch (error) {
      return {
        success: false,
        message:
          error.response?.data?.message || 'Lỗi khi lấy danh sách khảo sát',
        error: error.response?.data || error.message,
      };
    }
  },

  // Lấy chi tiết một survey theo ID
  getSurveyDetails: async (surveyId) => {
    try {
      const response = await axiosInstance.get(`/surveys/${surveyId}`);
      return {
        success: true,
        data: response.data.data,
        message: response.data.message,
      };
    } catch (error) {
      return {
        success: false,
        message:
          error.response?.data?.message || 'Lỗi khi lấy chi tiết khảo sát',
        error: error.response?.data || error.message,
      };
    }
  },

  // Nộp bài khảo sát
  submitSurvey: async (surveyId, answers) => {
    try {
      const response = await axiosInstance.post(`/surveys/${surveyId}/submit`, {
        answers,
      });
      return {
        success: true,
        data: response.data.data,
        message: response.data.message,
      };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Lỗi khi nộp bài khảo sát',
        error: error.response?.data || error.message,
      };
    }
  },

  // Submit survey cho chương trình
  submitProgramSurvey: async (
    surveyId,
    answers,
    participantInfo,
    programId,
    surveyType
  ) => {
    try {
      const response = await axiosInstance.post('/surveys/program-submit', {
        surveyId,
        answers,
        participantInfo,
        programId,
        surveyType,
      });
      return {
        success: true,
        data: response.data.data,
        message: response.data.message,
      };
    } catch (error) {
      return {
        success: false,
        message:
          error.response?.data?.message ||
          'Lỗi khi nộp bài khảo sát chương trình',
        error: error.response?.data || error.message,
      };
    }
  },

  // Lấy kết quả chi tiết của user hiện tại cho một survey
  getSurveyResults: async (surveyId, submissionId) => {
    try {
      const response = await axiosInstance.get(
        `/surveys/${surveyId}/results?submissionId=${submissionId}`
      );
      return {
        success: true,
        data: response.data.data,
        message: response.data.message,
      };
    } catch (error) {
      return {
        success: false,
        message:
          error.response?.data?.message || 'Lỗi khi lấy kết quả khảo sát',
        error: error.response?.data || error.message,
      };
    }
  },

  // Lấy lịch sử làm bài của user hiện tại
  getUserSurveyHistory: async () => {
    try {
      const response = await axiosInstance.get('/surveys/user-history');
      return {
        success: true,
        data: response.data.data,
        message: response.data.message,
      };
    } catch (error) {
      return {
        success: false,
        message:
          error.response?.data?.message || 'Lỗi khi lấy lịch sử khảo sát',
        error: error.response?.data || error.message,
      };
    }
  },

  // Helper methods để format dữ liệu
  formatSurveyForDisplay: (survey) => {
    if (!survey) return null;

    return {
      id: survey._id,
      title: survey.title,
      description: survey.description,
      type: survey.type,
      estimatedDuration: survey.estimated_duration || '5-10 min',
      questions: survey.questions || [],
      totalQuestions: survey.questions?.length || 0,
    };
  },

  formatAnswersForSubmission: (answers, surveyQuestions) => {
    // Convert frontend answers format to backend format
    const formattedAnswers = [];

    Object.entries(answers).forEach(([questionId, answer]) => {
      const question = surveyQuestions.find(q => q._id === questionId);
      if (!question) return;

      if (question.questionType === 'text') {
        // Text answer
        formattedAnswers.push({
          question_id: questionId,
          text_answer: answer.text_answer,
        });
      } else if (Array.isArray(answer)) {
        // Multiple choice answers
        answer.forEach(answerObj => {
          formattedAnswers.push({
            question_id: questionId,
            option_id: answerObj.option_id,
          });
        });
      } else {
        // Single choice answer
        formattedAnswers.push({
          question_id: questionId,
          option_id: answer.option_id,
        });
      }
    });

    return formattedAnswers;
  },

  getRiskLevelColor: (riskLevel) => {
    const colors = {
      low: '#84cc16',
      moderate: '#eab308',
      high: '#f97316',
      severe: '#ef4444',
    };
    return colors[riskLevel] || '#6b7280';
  },

  getRiskLevelText: (riskLevel) => {
    const texts = {
      low: 'Nguy cơ thấp',
      moderate: 'Nguy cơ trung bình',
      high: 'Nguy cơ cao',
      severe: 'Nguy cơ nghiêm trọng',
    };
    return texts[riskLevel] || 'Chưa xác định';
  },

  // Lấy khuyến nghị tổng hợp (courses, consultants, blogs) giống FE
  getComprehensiveRecommendations: async (surveyResults) => {
    try {
      const response = await axiosInstance.post('/recommendations', surveyResults);
      return {
        success: true,
        data: response.data.data,
        message: response.data.message,
      };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Lỗi khi lấy khuyến nghị',
        error: error.response?.data || error.message,
      };
    }
  },
};

// Legacy functions for backward compatibility
export const fetchSurveys = async () => {
  const response = await surveyService.getAllSurveysForAssessment();
  return response;
};

export const fetchSurveyDetail = async (id) => {
  const response = await surveyService.getSurveyDetails(id);
  return response;
};

export const submitSurvey = async (id, answers) => {
  const response = await surveyService.submitSurvey(id, answers);
  return response;
};

export const fetchUserSurveyHistory = async () => {
  const response = await surveyService.getUserSurveyHistory();
  return response;
};

// Lấy khuyến nghị tổng hợp (courses, consultants, blogs) giống FE
export const getComprehensiveRecommendations = async (surveyResults) => {
  try {
    const response = await axiosInstance.post('/recommendations', surveyResults);
    return {
      success: true,
      data: response.data.data,
      message: response.data.message,
    };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || 'Lỗi khi lấy khuyến nghị',
      error: error.response?.data || error.message,
    };
  }
};

export default surveyService;